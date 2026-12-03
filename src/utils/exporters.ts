import * as THREE from 'three';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import {
  ROBOT_SUMMARY,
  ROBOT_PARTS,
  PORT_ALLOCATION,
  BOM_ITEMS,
  ASSEMBLY_STEPS,
  R01_AUDIT_ROWS,
  ARM_MASS_BREAKDOWN,
  ARM_TORQUE_AUDIT,
  ARM_TORQUE_POSE_ROWS,
  R1_REACH_SEGMENT_ROWS,
  FASTENER_RECONCILIATION_ROWS,
  SIM_VERIFICATION_ROWS,
  PENDING_COUNCIL_DECISIONS,
  LASER_PLATE_DRAWINGS,
  BENCH_MEASUREMENT_CHECKLIST,
  CHANGELOG_V3,
  LaserPlateDrawingSpec,
} from '../data/robotSpec';
import { CollisionAuditReport } from '../three/buildRobot';

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = 'text/plain;charset=utf-8'
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================================================
// XUẤT BẢN VẼ CẮT LASER 2D RA CHUẨN DXF (AUTOCAD R12 — ĐƠN VỊ 1:1 MM)
// ============================================================================
export function generatePlateDXF(plate: LaserPlateDrawingSpec): string {
  const lines: string[] = [];
  const push = (...items: (string | number)[]) => {
    for (const it of items) lines.push(String(it));
  };

  push('0', 'SECTION', '2', 'HEADER');
  push('9', '$ACADVER', '1', 'AC1009');
  push('9', '$INSUNITS', '70', '4'); // 4 = millimeters
  push('0', 'ENDSEC');

  push('0', 'SECTION', '2', 'ENTITIES');

  const addLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    layer = 'OUTLINE_CUT'
  ) => {
    push(
      '0',
      'LINE',
      '8',
      layer,
      '10',
      x1.toFixed(3),
      '20',
      y1.toFixed(3),
      '30',
      '0.0',
      '11',
      x2.toFixed(3),
      '21',
      y2.toFixed(3),
      '31',
      '0.0'
    );
  };

  const addRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    layer: string
  ) => {
    addLine(x, y, x + w, y, layer);
    addLine(x + w, y, x + w, y + h, layer);
    addLine(x + w, y + h, x, y + h, layer);
    addLine(x, y + h, x, y, layer);
  };

  // Biên ngoài tấm
  addRect(0, 0, plate.widthMm, plate.heightMm, 'OUTLINE_CUT');

  // Các ô khoét (Cutouts)
  for (const c of plate.cutouts) {
    addRect(c.x, c.y, c.w, c.h, 'INNER_CUTOUT');
  }

  // Các lỗ khoan M3/M2/trục
  for (const h of plate.holes) {
    push(
      '0',
      'CIRCLE',
      '8',
      'DRILL_HOLES',
      '10',
      h.x.toFixed(3),
      '20',
      h.y.toFixed(3),
      '30',
      '0.0',
      '40',
      (h.d / 2).toFixed(3)
    );
  }

  // Nhãn khắc thông tin chi tiết
  push(
    '0',
    'TEXT',
    '8',
    'ANNOTATION',
    '10',
    '5.0',
    '20',
    (plate.heightMm + 8).toFixed(3),
    '30',
    '0.0',
    '40',
    '4.0',
    '1',
    `ThingBot01 MauA V3 - ${plate.partCode} (${plate.widthMm}x${plate.heightMm}x${plate.thicknessMm}mm - SL:${plate.quantity})`
  );

  push('0', 'ENDSEC', '0', 'EOF');
  return lines.join('\n');
}

// ============================================================================
// XUẤT BẢN VẼ KỸ THUẬT 2D RA SVG (TỶ LỆ 1:1 MM KÈM TỌA ĐỘ LỖ)
// ============================================================================
export function generatePlateSVG(plate: LaserPlateDrawingSpec): string {
  const pad = 38;
  const vw = plate.widthMm + pad * 2;
  const vh = plate.heightMm + pad * 2 + 24;

  const flipY = (y: number) => pad + (plate.heightMm - y);

  const cutoutsSvg = plate.cutouts
    .map(
      (c) => `
    <rect x="${pad + c.x}" y="${flipY(c.y + c.h)}" width="${c.w}" height="${c.h}"
      fill="#1e293b" stroke="#f59e0b" stroke-width="0.9" stroke-dasharray="3,1.5" />
    <text x="${pad + c.x + c.w / 2}" y="${flipY(c.y + c.h / 2)}"
      fill="#fbbf24" font-size="3.6" font-family="monospace" text-anchor="middle">${c.label}</text>`
    )
    .join('\n');

  const holesSvg = plate.holes
    .map(
      (h) => `
    <circle cx="${pad + h.x}" cy="${flipY(h.y)}" r="${h.d / 2}"
      fill="#0f172a" stroke="#38bdf8" stroke-width="0.8" />
    <line x1="${pad + h.x - h.d}" y1="${flipY(h.y)}" x2="${pad + h.x + h.d}" y2="${flipY(h.y)}"
      stroke="#38bdf8" stroke-width="0.35" />
    <line x1="${pad + h.x}" y1="${flipY(h.y) - h.d}" x2="${pad + h.x}" y2="${flipY(h.y) + h.d}"
      stroke="#38bdf8" stroke-width="0.35" />
    <text x="${pad + h.x + h.d / 2 + 1.5}" y="${flipY(h.y) - 1}"
      fill="#7dd3fc" font-size="3.1" font-family="monospace">(${h.x},${h.y}) Ø${h.d}</text>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" width="${vw}mm" height="${vh}mm">
  <rect width="100%" height="100%" fill="#0f172a" />
  <text x="${pad}" y="14" fill="#f8fafc" font-size="5.5" font-weight="bold" font-family="monospace">
    [${plate.partCode}] ${plate.title} — SL: ${plate.quantity} tấm
  </text>
  <text x="${pad}" y="22" fill="#94a3b8" font-size="3.8" font-family="monospace">
    Vật liệu: ${plate.material} | Khổ cắt: ${plate.widthMm} × ${plate.heightMm} × ${plate.thicknessMm} mm | Gốc (0,0) góc dưới-trái
  </text>

  <!-- Phôi tấm chính -->
  <rect x="${pad}" y="${pad}" width="${plate.widthMm}" height="${plate.heightMm}"
    fill="#1e293b" fill-opacity="0.7" stroke="#10b981" stroke-width="1.2" />

  ${cutoutsSvg}
  ${holesSvg}

  <!-- Đường kích thước bao -->
  <line x1="${pad}" y1="${pad + plate.heightMm + 12}" x2="${pad + plate.widthMm}" y2="${pad + plate.heightMm + 12}"
    stroke="#cbd5e1" stroke-width="0.6" />
  <text x="${pad + plate.widthMm / 2}" y="${pad + plate.heightMm + 18}"
    fill="#f8fafc" font-size="4.2" font-family="monospace" text-anchor="middle">${plate.widthMm} mm</text>

  <line x1="${pad - 12}" y1="${pad}" x2="${pad - 12}" y2="${pad + plate.heightMm}"
    stroke="#cbd5e1" stroke-width="0.6" />
  <text x="${pad - 16}" y="${pad + plate.heightMm / 2}"
    fill="#f8fafc" font-size="4.2" font-family="monospace" text-anchor="end">${plate.heightMm} mm</text>

  <text x="${pad}" y="${vh - 6}" fill="#64748b" font-size="3.4" font-family="monospace">
    Ghi chú: ${plate.notes}
  </text>
</svg>`;
}

// ============================================================================
// XUẤT MESH 3D RA FILE STL ASCII (CHỈ XUẤT MESH NHỰA PETG THUẦN — SỬA P0-04)
// Loại bỏ hoàn toàn motor TT, bánh cao su, thân servo MG996R/SG90, mạch PCB và dây thun khỏi STL!
// ============================================================================
export function exportObject3DToSTL(object: THREE.Object3D): string {
  const exporter = new STLExporter();
  const cleanGroup = new THREE.Group();
  object.updateMatrixWorld(true);

  let petgMeshCount = 0;
  object.traverse((child) => {
    if (
      (child as THREE.Mesh).isMesh &&
      !child.userData.noEdges &&
      child.userData.isPetgMesh === true
    ) {
      const srcMesh = child as THREE.Mesh;
      const clonedGeo = srcMesh.geometry.clone();
      clonedGeo.applyMatrix4(srcMesh.matrixWorld);
      cleanGroup.add(new THREE.Mesh(clonedGeo));
      petgMeshCount++;
    }
  });

  // Fallback an toàn nếu người dùng gọi xuất STL trên một tấm phẳng không đánh dấu isPetgMesh
  if (petgMeshCount === 0) {
    object.traverse((child) => {
      if ((child as THREE.Mesh).isMesh && !child.userData.noEdges) {
        const srcMesh = child as THREE.Mesh;
        const clonedGeo = srcMesh.geometry.clone();
        clonedGeo.applyMatrix4(srcMesh.matrixWorld);
        cleanGroup.add(new THREE.Mesh(clonedGeo));
      }
    });
  }

  const res = exporter.parse(cleanGroup, { binary: false });
  return typeof res === 'string' ? res : new TextDecoder().decode(res as DataView);
}

// ============================================================================
// XUẤT BẢNG BOM RA CSV CHUẨN UTF-8
// ============================================================================
export function generateBomCSV(): string {
  const header = [
    'STT',
    'Ten Hang Muc',
    'Ma Chi Tiet (23 Ma)',
    'Thong So Ky Thuat',
    'So Luong',
    'Don Gia (VND)',
    'Thanh Tien (VND)',
    'Nguon Mua',
    'Ghi Chu',
  ].join(',');

  const rows = BOM_ITEMS.map((item) =>
    [
      item.stt,
      `"${item.item.replace(/"/g, '""')}"`,
      `"${item.partCodes}"`,
      `"${item.spec.replace(/"/g, '""')}"`,
      `"${item.qty}"`,
      item.unitPriceVnd,
      item.totalVnd,
      `"${item.source}"`,
      `"${item.note.replace(/"/g, '""')}"`,
    ].join(',')
  );

  const totalVnd = BOM_ITEMS.reduce((acc, r) => acc + r.totalVnd, 0);
  rows.push(
    `,"TONG CONG GOI MUA NANG CAP (NGAN SACH <= 800.000 VND)",,,,"",${totalVnd},"Du ${800000 - totalVnd} VND",`
  );

  return '\uFEFF' + [header, ...rows].join('\n');
}

// ============================================================================
// XUẤT TRỌN BỘ HỒ SƠ CHẾ TẠO & KIỂM TOÁN VÒNG 3 RA JSON (LUÔN KÈM AUDIT REPORT — P1-08)
// ============================================================================
export function generateAuditBundleJSON(
  auditReport: CollisionAuditReport | null
): string {
  const payload = {
    meta: {
      generator: 'ThingBot 01 — Mẫu A 3D CAD & Manufacturing Studio (Vòng 3)',
      version: 'V3.0-LenhCaiTien03-13P0-12P1-3P2',
      exportedAt: new Date().toISOString(),
      scaleUnit: '1 Three.js unit = 1.000 mm',
    },
    summary: ROBOT_SUMMARY,
    changelogV3: CHANGELOG_V3,
    auditReport: auditReport, // Luôn đính kèm đầy đủ báo cáo kiểm toán Box3 mesh & bóng Ø40 (P1-08)
    r01PoseAudit: R01_AUDIT_ROWS,
    armMassAndTorque: {
      audit: ARM_TORQUE_AUDIT,
      segments: ARM_MASS_BREAKDOWN,
      poseTorqueTable: ARM_TORQUE_POSE_ROWS,
    },
    r1FourSegmentProof: R1_REACH_SEGMENT_ROWS,
    sim180sVerification: SIM_VERIFICATION_ROWS,
    fastenerReconciliation: FASTENER_RECONCILIATION_ROWS,
    pendingCouncilDecisions: PENDING_COUNCIL_DECISIONS,
    parts23: ROBOT_PARTS,
    laserPlates2D: LASER_PLATE_DRAWINGS,
    petg3DPartsList: ROBOT_PARTS.filter((p) => p.isPetg3d).map((p) => ({
      code: p.code,
      name: p.name,
      dimensionsMm: p.dimensionsMm,
      material: p.material,
      stlFile: `${p.code}_3D_part.stl`,
    })),
    portsAllocation: PORT_ALLOCATION,
    bomItems: BOM_ITEMS,
    bomTotalVnd: BOM_ITEMS.reduce((acc, r) => acc + r.totalVnd, 0),
    assemblySteps12: ASSEMBLY_STEPS,
    benchMeasurementChecklist14: BENCH_MEASUREMENT_CHECKLIST,
  };
  return JSON.stringify(payload, null, 2);
}
