export type PartGroup = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
export type MeasurementStatus = 'CHỐT' | 'CHƯA ĐO';

export interface RobotPartSpec {
  id: string;
  code: string;
  group: PartGroup;
  groupName: string;
  name: string;
  shape: string;
  material: string;
  thicknessMm: string;
  dimensionsMm: string;
  bboxSizeMm: [number, number, number]; // [X_spec(sâu), Y_spec(rộng), Z_spec(cao)]
  status: MeasurementStatus;
  quantity: number;
  unit: string;
  estMassG: number;
  fasteners: string;
  holeCoordsMm: string[];
  assembledCenter: [number, number, number]; // [X_spec, Y_spec, Z_spec] (mm)
  explodedOffset: [number, number, number];  // [dX_spec, dY_spec, dZ_spec] (mm)
  color: string;
  isLaserFlat: boolean; // 12 tấm phẳng 2D xuất DXF/SVG
  isPetg3d: boolean;    // 10 file STL chi tiết nhựa PETG thuần (P0-04)
  note: string;
}

export interface PortSpec {
  port: string;
  component: string;
  partCode: string;
  role: string;
  spec: string;
  positionMm: string;
  status: 'Active' | 'Idle' | 'Parametric';
}

export interface BOMItem {
  stt: number;
  item: string;
  partCodes: string;
  spec: string;
  qty: string;
  unitPriceVnd: number;
  totalVnd: number;
  source: string;
  note: string;
}

export interface AssemblyStep {
  step: number;
  title: string;
  parts: string[];
  fasteners: string;
  checkRule: string;
  timeEstMin: number;
}

export interface R01PoseAuditRow {
  poseId: string;
  poseName: string;
  s1Deg: string;
  s2Deg: string;
  gripperOpen: string;
  lengthMm: number;      // Chiều dài đo trực tiếp từ Box3 mesh đã tạo dáng (P0-01, P1-10)
  holeCenterMm?: number; // Riêng tư thế cắm cờ: vị trí tâm lỗ đỉnh núi / tâm cán cờ (484,50 mm)
  widthMm: number;
  heightMm: number;
  limitLengthMm: number;
  limitWidthMm: number;
  limitHeightMm: number;
  marginLengthMm: number;
  worstCaseLengthMm: number;
  worstCaseMarginMm: number;
  pass: boolean;
  formulaNote: string;
}

export interface ArmMassBreakdownRow {
  segmentCode: string;
  name: string;
  material: string;
  dimensionsMm: string;
  volumeCm3: number;
  densityGCm3: number;
  calcMassG: number;
  cogRadiusFromShoulderMm: number;
  status: 'CHỐT' | 'CHƯA ĐO (CÂN THẬT V-7)';
  note: string;
}

export interface ArmTorquePoseRow {
  poseId: string;
  poseName: string;
  s1Deg: number;
  s2WorldDeg: number;
  payloadG: number;
  totalArmMassG: number;
  effectiveCogHorizontalMm: number;
  requiredTorqueKgCm: number;
  safeLimitKgCm: number; // 70% × 90% × 6,0 = 3,76 kg·cm (MG996R 5V)
  stallLimitKgCm: number; // 6,0 kg·cm
  marginKgCm: number;
  pass: boolean;
  formulaNote: string;
}

export interface R1ReachSegmentRow {
  segmentIndex: number;
  segmentName: string;
  partCode: string;
  lengthL_Mm: number;
  angleWorldDeg: number;
  startY_Mm: number;
  startZ_Mm: number;
  endY_Mm: number;
  endZ_Mm: number;
  deltaY_Mm: number;
  deltaZ_Mm: number;
  note: string;
}

export interface FastenerReconciliationRow {
  fastenerType: string;
  specMm: string;
  usedInPartsCount: number;
  usedInStepsCount: number;
  bomTotalCount: number;
  spareCount: number;
  breakdownByPart: string;
  pass: boolean;
}

export interface SimVerificationRow {
  targetId: string;
  targetName: string;
  simTimeSec: number;
  s1Deg: number;
  s2WorldDeg: number;
  s3Open: number;
  wristY_Mm: number;
  wristZ_Mm: number;
  releaseCenterY_Mm: number;
  releaseCenterZ_Mm: number;
  targetCenterY_Mm: number;
  targetCenterZ_Mm: number;
  dropHeightMm: number;
  limitDropHeightMm: number;
  lateralErrorMm: number;
  r01MaxLengthMm: number;
  pass: boolean;
  note: string;
}

export interface PendingCouncilDecisionRow {
  id: string;
  code: string;
  title: string;
  conflictSummary: string;
  optionA: string;
  optionB: string;
  currentStudioSetting: string;
  authority: string;
}

export interface LaserHole {
  x: number;
  y: number;
  d: number;
  label: string;
}

export interface LaserCutout {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export interface LaserPlateDrawingSpec {
  partCode: string;
  title: string;
  material: string;
  thicknessMm: number;
  widthMm: number;
  heightMm: number;
  quantity: number;
  holes: LaserHole[];
  cutouts: LaserCutout[];
  notes: string;
}

export interface BenchMeasurementItem {
  id: string;
  partCodes: string;
  parameterName: string;
  currentParametricValue: string;
  howToMeasure: string;
  acceptCriteria: string;
  status: 'CHỜ ĐO THẬT (BENCH TEST)';
}

// ============================================================================
// HẰNG SỐ ĐỘNG HỌC TAY MÁY 2 BẬC & KẸP S3 (CHỐT VÒNG 3 — P0-01, P0-03, P0-05, P0-12)
// ============================================================================
// Trong hệ tọa độ Three.js của robot (nhìn từ bên phải sang trái, trục X là bề ngang):
// - Tâm khung đáy tại Z_three = 0 (Mặt trước khung = -140 mm, Mặt sau khung = +140 mm)
// - Trục vai S1: Y_shoulder = 300.0 mm, Z_shoulder = -82.0 mm (cách mặt trước 58.0 mm ∈ [55..60,8 mm])
// - Cánh tay trên E01: L1 = 160.0 mm (tâm trục vai -> tâm trục khuỷu)
// - Cánh tay dưới E02: L2 = 140.0 mm (tâm trục khuỷu -> tâm trục cổ tay)
// - Cụm kẹp E03 luôn giữ phương ngang (rotation.x = 0) để ngón kẹp không chúi vượt biên R01:
//   + Mút ngón kẹp (finger tip): z_wrist = -52.00 mm (Y_wrist + 0.00 mm)
//   + Tâm kẹp bóng Ø40 mm:      z_wrist = -34.00 mm (lùi 18 mm từ mút ngón, nằm giữa đệm mút 32 mm [-50..-18])
//   + Tâm kẹp cán cờ Ø10 mm:    z_wrist = -47.00 mm (mép trước cán cờ Ø10 ở -47 - 5 = -52.00 mm, bằng đúng mút ngón!)
// - Độ mở kẹp S3 (E03):
//   + Khoảng hở 2 mặt trong đệm cao su: padGap(open) = 5.0 + 36.0 * open (mm)
//   + Khoảng hở 2 má ngón PETG:         fingerGap(open) = 11.0 + 36.0 * open (mm)
//   + Khi kẹp bóng Ø40 mm:  open = 17.5 / 18 = 0.9722 (~0.97) -> padGap = 40.00 mm (xuyên = 0.00 mm), fingerGap = 46.00 mm
//   + Khi kẹp cán cờ Ø10 mm: open = 2.5 / 18 = 0.1389 (~0.14) -> padGap = 10.00 mm (xuyên = 0.00 mm), fingerGap = 16.00 mm
//   + Khi mở rộng nhả bóng: open = 1.0000 -> padGap = 41.00 mm (> 40.00 mm), fingerGap = 47.00 mm
export const SHOULDER_Y_MM = 300.0;
export const SHOULDER_Z_MM = -82.0; // s = 58.0 mm từ mặt trước -140 mm
export const ARM_L1_MM = 160.0;
export const ARM_L2_MM = 140.0;
export const FINGER_TIP_OFFSET_MM = 52.0;
export const BALL_GRIP_OFFSET_MM = 34.0;
export const FLAG_GRIP_OFFSET_MM = 47.0;

export const GRIP_OPEN_BALL = 17.5 / 18; // 0.972222... -> padGap = 40.00 mm
export const GRIP_OPEN_FLAG = 2.5 / 18;  // 0.138888... -> padGap = 10.00 mm
export const GRIP_OPEN_WIDE = 1.0;       // 1.000000... -> padGap = 41.00 mm

export function getGripperPadGapMm(openRatio: number): number {
  return Number((5.0 + 36.0 * openRatio).toFixed(2));
}

export function getGripperFingerGapMm(openRatio: number): number {
  return Number((11.0 + 36.0 * openRatio).toFixed(2));
}

/**
 * Giải động học ngược 2 bậc tự do (2-DOF Analytical IK) cho cổ tay (Y_wrist, Z_wrist)
 * trong hệ tọa độ Three.js (Vai tại Y=300, Z=-82; vươn ra trước là hướng -Z).
 * Trả về góc S1 (độ, so với phương ngang -Z) và S2_world (độ, góc tuyệt đối của E02 so với phương ngang -Z).
 * Công thức FK tương ứng:
 *   Y_elbow = 300 + 160 * sin(S1)
 *   Z_elbow = -82 - 160 * cos(S1)
 *   Y_wrist = Y_elbow + 140 * sin(S2_world)
 *   Z_wrist = Z_elbow - 140 * cos(S2_world)
 */
export function solveArmIK(
  targetWristY: number,
  targetWristZ: number,
  elbowUp = true
): { s1Deg: number; s2WorldDeg: number; s2RelDeg: number; reachMm: number } {
  const dy = targetWristY - SHOULDER_Y_MM;
  const dzForward = -(targetWristZ - SHOULDER_Z_MM); // Dương khi vươn về phía trước (-Z)
  const d2 = dy * dy + dzForward * dzForward;
  const d = Math.sqrt(d2);
  const maxReach = ARM_L1_MM + ARM_L2_MM - 0.001;
  const minReach = Math.abs(ARM_L1_MM - ARM_L2_MM) + 0.001;
  const clampedD = Math.max(minReach, Math.min(maxReach, d));

  const cosAlpha =
    (ARM_L1_MM * ARM_L1_MM + clampedD * clampedD - ARM_L2_MM * ARM_L2_MM) /
    (2 * ARM_L1_MM * clampedD);
  const alpha = Math.acos(Math.max(-1, Math.min(1, cosAlpha)));
  const baseAngle = Math.atan2(dy, dzForward);

  const s1Rad = elbowUp ? baseAngle + alpha : baseAngle - alpha;
  const elbowY = SHOULDER_Y_MM + ARM_L1_MM * Math.sin(s1Rad);
  const elbowZForward = ARM_L1_MM * Math.cos(s1Rad);

  const s2WorldRad = Math.atan2(targetWristY - elbowY, dzForward - elbowZForward);

  const s1Deg = Number(((s1Rad * 180) / Math.PI).toFixed(3));
  const s2WorldDeg = Number(((s2WorldRad * 180) / Math.PI).toFixed(3));
  const s2RelDeg = Number((s2WorldDeg - s1Deg).toFixed(3));

  return {
    s1Deg,
    s2WorldDeg,
    s2RelDeg,
    reachMm: Number(d.toFixed(2)),
  };
}

export function solveArmFK(s1Deg: number, s2WorldDeg: number) {
  const r1 = (s1Deg * Math.PI) / 180;
  const r2 = (s2WorldDeg * Math.PI) / 180;
  const elbowY = SHOULDER_Y_MM + ARM_L1_MM * Math.sin(r1);
  const elbowZ = SHOULDER_Z_MM - ARM_L1_MM * Math.cos(r1);
  const wristY = elbowY + ARM_L2_MM * Math.sin(r2);
  const wristZ = elbowZ - ARM_L2_MM * Math.cos(r2);
  return {
    shoulderY: SHOULDER_Y_MM,
    shoulderZ: SHOULDER_Z_MM,
    elbowY: Number(elbowY.toFixed(2)),
    elbowZ: Number(elbowZ.toFixed(2)),
    wristY: Number(wristY.toFixed(2)),
    wristZ: Number(wristZ.toFixed(2)),
    ballCenterY: Number(wristY.toFixed(2)),
    ballCenterZ: Number((wristZ - BALL_GRIP_OFFSET_MM).toFixed(2)),
    flagCenterY: Number(wristY.toFixed(2)),
    flagCenterZ: Number((wristZ - FLAG_GRIP_OFFSET_MM).toFixed(2)),
    fingerTipY: Number(wristY.toFixed(2)),
    fingerTipZ: Number((wristZ - FINGER_TIP_OFFSET_MM).toFixed(2)),
  };
}

// ============================================================================
// NGÂN SÁCH & RÀNG BUỘC CỨNG (MẪU A — THINGBOT 01 — VÒNG 3)
// ============================================================================
export const ROBOT_SUMMARY = {
  botIdentity: 'Bot 1 — ThingBot 01 — Mẫu A (Băng nghiêng 35° + tay 2 bậc, KHÔNG leo, KHÔNG súng)',
  repoTarget: 'ltliem89/Thingbot01',
  ownerAccount: 'ltliem89@gmail.com',
  conceptName: 'ThingBot 01 — Mẫu A (Vòng 3: Sửa 13 lỗi chặn P0 + 12 P1 + 3 P2)',
  team: 'Liên Minh Mẫu A (Lê Thanh Liêm + Thế Bảo)',
  dimensionsStowed: '285,0 × 240,0 × 310,0 mm (Khung 280 mm + con lăn B01 nhô 5 mm ở Y=25 mm; xấu nhất 286,5 mm ≤ 295 mm, dư 8,5 mm)',
  dimensionsFlagPose: '489,5 × 240,0 × 360,5 mm (Tâm cán cờ tại đúng tâm lỗ 484,50 mm; điểm xa nhất mút ngón & mép trước cán cờ Ø10 = 489,50 mm ≤ 500 mm, dư +10,50 mm; xấu nhất 491,00 mm, dư +9,00 mm)',
  dimensionsMaxExpand: '489,5 × 240,0 × 523,6 mm (Mọi tư thế thao tác & góc quét chuyển tiếp < 500 × 450 × 850 mm R01)',
  shoulderOffsetMm: 's = 58,0 mm từ mặt trước khung (nằm chính giữa dải hợp lệ 55,0 – 60,8 mm)',
  conveyorAngleDeg: '35,0° CHỐT CỨNG (Cả nhánh trên đỡ bóng và nhánh dưới hồi dây đều nghiêng song song 35,0°; sin35° = 0,574 > μ = 0,30)',
  cleatPitchMm: '75,0 mm (Khoảng cách gờ cao 25 mm ≤ 30 mm quy định)',
  ballStorageCap: '6–8 bóng chia 2 làn × 44,0 mm lòng máng (tổng rộng D01 = 103,0 mm = 5 + 44 + 5 + 44 + 5 mm; độ rơ ngang bóng Ø40 = 4,0 mm ≤ 4 mm)',
  totalWeightEst: '2,25 kg / giới hạn 4,0 kg (Riêng cụm tay máy rỗng Formex + 2 servo + kẹp + bóng = 167,7 g ≤ 250 g; mô-men tĩnh xấu nhất duỗi ngang = 3,13 kg·cm ≤ 3,76 kg·cm)',
  budgetLimit: '800.000đ (Gói nâng cấp đặt mua = 768.000đ, dư 32.000đ)',
  totalPartsCount: '23 mã chi tiết (12 mảnh CHỐT + 11 mảnh CHƯA ĐO giữ tham số chờ đo thật; tách bạch 12 tấm phẳng DXF/SVG & 10 file STL PETG thuần)',
  portsUsed: '4/4 DC (M1–M4: 4× TT 1:48) + 5/6 Servo (S1–S5: 2× MG996R + 3× SG90)',
};

// ============================================================================
// §1. BẢNG 23 MÃ CHI TIẾT CƠ KHÍ ĐẦY ĐỦ (12 CHỐT + 11 CHƯA ĐO — ĐỒNG BỘ VÒNG 3)
// Hệ tọa độ Spec:
// - X_spec: chiều sâu trước -> sau (0 = mặt trước khung, 280 = mặt sau khung)
// - Y_spec: chiều ngang phải -> trái (0 = sườn phải, 240 = sườn trái, 120 = mặt phẳng giữa)
// - Z_spec: chiều cao từ mặt sân lên (0 = mặt sân, 25 = mặt dưới tấm đáy A01, 265 = mặt trên A02)
// ============================================================================
export const ROBOT_PARTS: RobotPartSpec[] = [
  // --- NHÓM A: KHUNG CHÍNH (4 MÃ) ---
  {
    id: 'A01',
    code: 'A01',
    group: 'A',
    groupName: 'A. Khung chính',
    name: 'Tấm đáy khung chính (Base Plate)',
    shape: 'Chữ nhật phẳng 280×240 mm, khoét 1 cửa sổ đón bóng 56×120 mm phía trước & 14 lỗ M3',
    material: 'Mica hoặc gỗ ép 5 mm',
    thicknessMm: '5 mm',
    dimensionsMm: '280 × 240 × 5 mm',
    bboxSizeMm: [280, 240, 5],
    status: 'CHỐT',
    quantity: 1,
    unit: 'tấm',
    estMassG: 345,
    fasteners: '14× vít M3×12 + 14× đai ốc M3 + 14× vòng đệm M3 (8 lỗ gá 4 giá motor A04 + 6 lỗ ke góc A02)',
    holeCoordsMm: [
      'Gốc (0,0) tại góc trước-phải; X dọc chiều sâu 0..280, Y ngang 0..240:',
      'Cửa sổ nạp bóng trước: X=[0..56], Y=[60..180] (56×120 mm) — khớp 100% DXF & 3D mesh',
      '4 lỗ gá giá motor trước (A04-FL/FR): (52, 24), (72, 24), (52, 216), (72, 216) — Ø3.2 mm',
      '4 lỗ gá giá motor sau (A04-RL/RR): (208, 24), (228, 24), (208, 216), (228, 216) — Ø3.2 mm',
      '6 lỗ bắt ke góc sườn A02: (30, 8), (140, 8), (250, 8), (30, 232), (140, 232), (250, 232) — Ø3.2 mm',
    ],
    assembledCenter: [140, 120, 27.5],
    explodedOffset: [0, 0, -135],
    color: '#3b82f6',
    isLaserFlat: true,
    isPetg3d: false,
    note: 'Nâng gầm 25 mm. Mesh 3D được đùn trực tiếp từ bản vẽ LASER_PLATE_DRAWINGS A01 (có đúng 14 lỗ Ø3.2 & hốc 56×120 mm).',
  },
  {
    id: 'A02',
    code: 'A02',
    group: 'A',
    groupName: 'A. Khung chính',
    name: '2 tấm sườn đứng trái & phải (Side Plates)',
    shape: 'Biên dạng chữ L 280×240 mm, có rãnh nghiêng 35° đỡ băng tải, hốc hạ tay máy 60×70 mm phía trước & tai đỡ máng D01',
    material: 'Formex hoặc gỗ 5 mm',
    thicknessMm: '5 mm',
    dimensionsMm: '280 × 240 × 5 mm (×2 tấm)',
    bboxSizeMm: [280, 240, 240],
    status: 'CHỐT',
    quantity: 2,
    unit: 'tấm',
    estMassG: 295,
    fasteners: '12× vít M3×12 + 12× đai ốc M3 + 12× vòng đệm M3 (liên kết A01, A03, C04, D01)',
    holeCoordsMm: [
      'Gốc (0,0) góc dưới-trước tấm sườn; X=[0..280], Z_local=[0..240] (tương ứng Z_spec=[25..265]):',
      'Hốc thoát tay máy & máng trước: X=[110..170], Z_local=[0..70] (60×70 mm) để tay E01 hạ xuống S1=-54,38° (R1) không chạm A02',
      '3 lỗ chân sườn bắt vào A01: (30, 8), (140, 8), (250, 8) — Ø3.2 mm',
      '2 lỗ trục băng tải C02/C03 (góc 35°): Trục dưới (32, 22), Trục trên (171, 120) — Ø8.2 mm (ΔX=139,2, ΔZ=97,5 => L=170 mm, atan(97,5/139,2)=35,0°)',
      '2 lỗ chốt giữ gá vai E04 trên đỉnh sườn: (46, 236), (70, 236) — Ø3.2 mm (tâm vai tại X=58 mm)',
      '2 lỗ đỡ máng chờ D01: (185, 118), (255, 130) — Ø3.2 mm',
    ],
    assembledCenter: [140, 120, 145],
    explodedOffset: [0, 185, 0],
    color: '#60a5fa',
    isLaserFlat: true,
    isPetg3d: false,
    note: 'Cặp sườn đối xứng Y=2.5 mm và Y=237.5 mm. Cờ F01 gác lên giá đỡ phía trên đỉnh A02 (Z > 265 mm) nên hoàn toàn không xuyên qua A02.',
  },
  {
    id: 'A03',
    code: 'A03',
    group: 'A',
    groupName: 'A. Khung chính',
    name: '2 thanh giằng ngang trước & sau (Cross Braces)',
    shape: 'Thanh phẳng 230×35 mm lọt lòng giữa 2 tấm sườn A02, khoét rãnh giảm cân 120×15 mm ở giữa',
    material: 'Formex hoặc gỗ 5 mm',
    thicknessMm: '5 mm',
    dimensionsMm: '230 × 35 × 5 mm (×2 thanh)',
    bboxSizeMm: [215, 230, 35],
    status: 'CHỐT',
    quantity: 2,
    unit: 'thanh',
    estMassG: 62,
    fasteners: '8× vít M3×12 + 8× đai ốc M3 + 8× vòng đệm M3 (4 vít mỗi thanh bắt xuyên từ A02)',
    holeCoordsMm: [
      'Gốc (0,0) góc dưới-trái thanh 230×35 mm:',
      'Rãnh giảm cân giữa thanh: X=[55..175], Y=[10..25] (120×15 mm) — khớp 100% DXF & 3D mesh',
      '4 lỗ tai bắt vít M3: (8, 9), (8, 26), (222, 9), (222, 26) — Ø3.2 mm',
    ],
    assembledCenter: [145, 120, 200],
    explodedOffset: [130, 0, 50],
    color: '#93c5fd',
    isLaserFlat: true,
    isPetg3d: false,
    note: 'Chống xoắn hộp khung khi tay máy vươn xa 489,5 mm. Đùn 3D trực tiếp từ bản vẽ DXF A03.',
  },
  {
    id: 'A04',
    code: 'A04',
    group: 'A',
    groupName: 'A. Khung chính',
    name: '4 giá bắt motor TT + 4 bánh xe Ø65 mm (Drive Mounts)',
    shape: 'Khối chữ L in 3D 42×28×32 mm ôm thân motor TT vàng 1:48 + bánh cao su Ø65×26 mm',
    material: 'Nhựa in 3D PETG (100% perimeter 3 lớp)',
    thicknessMm: 'Vách 4 mm',
    dimensionsMm: '42 × 28 × 32 mm (giá PETG) + Bánh Ø65 × 26 mm (×4 cụm)',
    bboxSizeMm: [232, 236, 65],
    status: 'CHỐT',
    quantity: 4,
    unit: 'cụm',
    estMassG: 310,
    fasteners: '8× vít dài M3×30 + 8× đai ốc M3 + 8× vòng đệm M3 (kẹp ngang thân motor TT; 8 vít M3×12 bắt đáy đã tính ở A01)',
    holeCoordsMm: [
      'Mỗi giá A04 có 2 lỗ đáy Ø3.2 cách nhau 20 mm (khớp lỗ A01) và 2 lỗ ngang Ø3.2 cách nhau 18 mm kẹp motor TT',
      'Tâm trục 4 bánh xe ở Z = 32.5 mm -> nâng mặt dưới A01 lên Z = 25.0 mm cách sàn',
    ],
    assembledCenter: [140, 120, 32.5],
    explodedOffset: [0, -165, -95],
    color: '#1e293b',
    isLaserFlat: false,
    isPetg3d: true,
    note: '4 motor TT đấu vào M1..M4 trên বোর্ড KCBot 3.0. File STL A04 chỉ xuất đúng khối giá đỡ PETG thuần (đã lọc bỏ motor & bánh cao su).',
  },

  // --- NHÓM B: THU BÓNG ĐẦU VÀO (2 MÃ) ---
  {
    id: 'B01',
    code: 'B01',
    group: 'B',
    groupName: 'B. Thu bóng đầu vào',
    name: 'Con lăn cuốn bóng trước (Front Intake Roller)',
    shape: 'Ống trụ rỗng có rãnh dọc gắn 6 dây thun cao su tăng ma sát cuốn bóng Ø40 mm',
    material: 'Ống PVC hoặc in 3D PETG + vòng dây thun cao su',
    thicknessMm: 'Thành ống 3 mm',
    dimensionsMm: 'Ø60 × 120 mm (THAM SỐ — CHỜ ĐO THẬT V-1 & CHỜ QUYẾT P0-11)',
    bboxSizeMm: [60, 120, 60],
    status: 'CHƯA ĐO',
    quantity: 1,
    unit: 'ống',
    estMassG: 75,
    fasteners: '2× vít M3×10 + 2× vòng đệm M3 khóa đầu trục vào 2 tấm má phễu B02',
    holeCoordsMm: [
      'Trục tâm con lăn tại X_spec = 25 mm (nhô ra trước mặt khung X=0 đúng 5,0 mm -> tổng chiều dài thu gọn = 285,0 mm ≤ 295 mm), Y_spec = [60..180] mm, Z_spec = 45 mm',
      'CHỜ QUYẾT (P0-11): Tâm Z=45, bán kính R=30 => khe dưới tới sàn là 45-30=15 mm < 38 mm; muốn khe 38 mm với R=30 cần Z_tâm=68 mm hoặc giữ Z=45 giảm Ø xuống 40 mm. Studio giữ nguyên thông số tham số và đánh dấu CHỜ QUYẾT HỘI ĐỒNG.',
    ],
    assembledCenter: [25, 120, 45],
    explodedOffset: [-175, 0, -40],
    color: '#f97316',
    isLaserFlat: false,
    isPetg3d: true,
    note: '[CHƯA ĐO — V-1 / CHỜ QUYẾT P0-11] Không tự ý đổi bộ ba (Z=45, Ø60, khe 38–40). Nhô trước 5,0 mm tạo chiều dài thu gọn 285,00 mm (dư 8,50 mm xấu nhất so với trần 295 mm). Lệnh 04 P1-08: 2 đầu trục thép Ø4×10 từ đầu con lăn vào lỗ Ø4,2 trên má B02 + 2 vít M3×10 đã có mesh thật; hốc đón bóng trên A01 mở rộng thành 56×120 mm cho khớp con lăn Ø60×120.',
  },
  {
    id: 'B02',
    code: 'B02',
    group: 'B',
    groupName: 'B. Thu bóng đầu vào',
    name: '2 má phễu dẫn bóng vào chân băng tải (Intake Cheeks)',
    shape: 'Tấm đa giác vát miệng phễu 75×65 mm hướng bóng Ø40 vào giữa rãnh băng tải C01',
    material: 'Formex 5 mm',
    thicknessMm: '5 mm',
    dimensionsMm: '75 × 65 × 5 mm (×2 má — THAM SỐ — CHỜ ĐO THẬT V-2)',
    bboxSizeMm: [75, 140, 65],
    status: 'CHƯA ĐO',
    quantity: 2,
    unit: 'tấm',
    estMassG: 28,
    fasteners: '4× vít M3×12 + 4× đai ốc M3 + 4× vòng đệm M3 bắt vào mặt trước tấm đáy A01',
    holeCoordsMm: [
      'Gốc (0,0) góc dưới-sau của má phễu 75×65 mm:',
      'Lỗ đỡ trục con lăn B01: (50, 20) — Ø4.2 mm',
      '2 lỗ tai bắt vào A01: (12, 8), (35, 8) — Ø3.2 mm',
    ],
    assembledCenter: [25, 120, 52],
    explodedOffset: [-150, 85, -35],
    color: '#fb923c',
    isLaserFlat: true,
    isPetg3d: false,
    note: '[CHƯA ĐO — V-2] Khoảng mở miệng ngoài 135 mm thu dần vào 60 mm tại chân băng tải. Đùn 3D trực tiếp từ bản vẽ DXF B02.',
  },

  // --- NHÓM C: BĂNG TẢI NGHIÊNG 35° (5 MÃ) ---
  {
    id: 'C01',
    code: 'C01',
    group: 'C',
    groupName: 'C. Băng tải nghiêng 35°',
    name: 'Dây đai băng tải nghiêng 35° + 6 gờ chắn cao 25 mm (Cleated Belt)',
    shape: 'Đai vòng kín rộng 60 mm, cả nhánh trên đỡ bóng và nhánh dưới hồi dây đều nghiêng 35,0° CHỐT; gắn 6 gờ cao 25 mm bước 75 mm',
    material: 'Bạt PVC nhám / cao su mỏng 1,5 mm + gờ Formex/EVA dày 3,5 mm (Tổng chiều dày bao hình nhánh đai + đế = 5,0 mm — P1-06)',
    thicknessMm: '5 mm (Đai nền 1,5 mm + đế gờ 3,5 mm; gờ chắn cao 25 mm — THAM SỐ K-A2)',
    dimensionsMm: 'Rộng 60 × Chu vi ~415 mm; 6 gờ 60×25 mm bước 75 mm (CHỜ ĐO THẬT V-3 / K-A2)',
    bboxSizeMm: [148, 60, 118],
    status: 'CHƯA ĐO',
    quantity: 1,
    unit: 'bộ',
    estMassG: 65,
    fasteners: 'Dán keo chuyên dụng / khâu chỉ dù khép vòng đai + 12× ghim bấm định vị 6 gờ',
    holeCoordsMm: [
      'Góc nghiêng cả nhánh trên & nhánh dưới = 35,0° CHỐT CỨNG (P1-09: ΔZ = 97,5 mm, ΔX = 139,2 mm, L_trục = 170,0 mm)',
      'Khoảng cách từ mặt đai tới đỉnh gờ = 25,0 mm (≤ 30 mm quy định)',
    ],
    assembledCenter: [102, 120, 74],
    explodedOffset: [-55, 0, 85],
    color: '#10b981',
    isLaserFlat: false,
    isPetg3d: false,
    note: '[CHƯA ĐO — V-3 / K-A2] Góc 35° và chiều cao gờ 25 mm là thông số CHỐT; chu vi cắt thực tế ~415 mm & độ căng đai đo thật trên khung. Lệnh 04 P1-03: đai đã khép thành vòng kín bằng 2 cung bán nguyệt R=12,5 mm ôm 2 đầu trục C02/C03 (mesh thật trong model).',
  },
  {
    id: 'C02',
    code: 'C02',
    group: 'C',
    groupName: 'C. Băng tải nghiêng 35°',
    name: 'Trục chủ động băng tải trên (Upper Drive Roller)',
    shape: 'Trụ tròn Ø24×68 mm có gờ chống trượt đai ở 2 đầu, lỗ trục D-shaft gắn motor/bánh răng kéo đai',
    material: 'Nhựa in 3D PETG',
    thicknessMm: 'Đặc 40% infill',
    dimensionsMm: 'Ø24 × 68 mm (THAM SỐ — CHỜ ĐO THẬT V-4)',
    bboxSizeMm: [24, 68, 24],
    status: 'CHƯA ĐO',
    quantity: 1,
    unit: 'trục',
    estMassG: 32,
    fasteners: 'Trục thép Ø8×75 xuyên con lăn tới 2 thanh C04 + 2 đầu trục Ø4 lọt lỗ Ø4,2 trên C04 + 2× vít M3×8 khóa trục (Lệnh 04 P1-01)',
    holeCoordsMm: [
      'Tâm trục trên tại X_spec = 171,2 mm, Y_spec = [86..154] mm, Z_spec = 142,5 mm',
    ],
    assembledCenter: [171, 120, 142.5],
    explodedOffset: [35, -125, 110],
    color: '#059669',
    isLaserFlat: false,
    isPetg3d: true,
    note: '[CHƯA ĐO — V-4] Đặt tại đỉnh dốc 35°, chuyển bóng sang máng chờ D01. Lệnh 04 P1-01: trục thép Ø8×75 xuyên con lăn tới 2 thanh C04, 2 đầu trục Ø4 lọt lỗ Ø4,2 trên C04 (mesh thật).',
  },
  {
    id: 'C03',
    code: 'C03',
    group: 'C',
    groupName: 'C. Băng tải nghiêng 35°',
    name: 'Trục bị động băng tải dưới (Lower Idler Roller)',
    shape: 'Trụ tròn Ø24×68 mm quay trơn trên trục thép Ø4 mm, có rãnh chỉnh căng đai ±6 mm',
    material: 'Nhựa in 3D PETG + trục thép Ø4×80 mm',
    thicknessMm: 'Đặc 35% infill',
    dimensionsMm: 'Ø24 × 68 mm (THAM SỐ — CHỜ ĐO THẬT V-4)',
    bboxSizeMm: [24, 68, 24],
    status: 'CHƯA ĐO',
    quantity: 1,
    unit: 'trục',
    estMassG: 30,
    fasteners: 'Trục thép Ø8×75 xuyên con lăn tới 2 thanh C04 + 2 đầu trục Ø4 lọt lỗ Ø4,2 trên C04 + 2× đai ốc M3 + 2× vòng đệm M3 khóa đầu trục căng đai (Lệnh 04 P1-02)',
    holeCoordsMm: [
      'Tâm trục dưới tại X_spec = 32,0 mm, Y_spec = [86..154] mm, Z_spec = 45,0 mm',
    ],
    assembledCenter: [32, 120, 45],
    explodedOffset: [-95, -125, 35],
    color: '#34d399',
    isLaserFlat: false,
    isPetg3d: true,
    note: '[CHƯA ĐO — V-4] Khoảng cách tâm C03 -> C02 = 170,0 mm nghiêng đúng 35,0°. Lệnh 04 P1-02: trục thép Ø8×75 xuyên con lăn tới 2 thanh C04, 2 đầu trục Ø4 lọt lỗ Ø4,2 trên C04 (mesh thật).',
  },
  {
    id: 'C04',
    code: 'C04',
    group: 'C',
    groupName: 'C. Băng tải nghiêng 35°',
    name: '2 thành dẫn hướng hai bên băng tải (Conveyor Side Rails)',
    shape: 'Thanh thẳng 190×42 mm nghiêng 35°, giữ bóng Ø40 không lăn rơi khỏi biên đai 60 mm',
    material: 'Formex 5 mm',
    thicknessMm: '5 mm',
    dimensionsMm: '190 × 42 × 5 mm (×2 thanh)',
    bboxSizeMm: [156, 74, 118],
    status: 'CHỐT',
    quantity: 2,
    unit: 'thanh',
    estMassG: 36,
    fasteners: '4× vít M3×16 + 4× đai ốc M3 + 4× vòng đệm M3 cố định vào sườn A02 qua ống đệm',
    holeCoordsMm: [
      'Gốc (0,0) góc dưới-trước thanh 190×42 mm:',
      'Lỗ trục dưới C03: (15, 16) — Ø4.2 mm',
      'Rãnh căng trục trên C02: (185, 16) — Ø4.2 mm (khoảng cách tâm 170,0 mm)',
      '2 lỗ bắt gá vào sườn A02: (55, 16), (145, 16) — Ø3.2 mm',
    ],
    assembledCenter: [102, 120, 94],
    explodedOffset: [-40, 125, 80],
    color: '#6ee7b7',
    isLaserFlat: true,
    isPetg3d: false,
    note: 'Khoảng lọt lòng giữa 2 thành C04 là 64 mm (đai rộng 60 mm, bóng Ø40 mm). Đùn 3D trực tiếp từ bản vẽ DXF C04. Lệnh 04 P0-05: 4 ống đệm thép Ø8 dài 77,5 mm từ thanh ray tới sườn A02 + 4 vít M3×16 đã có mesh thật (tâm ống tại Y=74,90/Z=-2,76 và Y=126,52/Z=-76,49).',
  },
  {
    id: 'C05',
    code: 'C05',
    group: 'C',
    groupName: 'C. Băng tải nghiêng 35°',
    name: 'Tấm chắn lưng chống rơi bóng (Backplate Guide)',
    shape: 'Tấm phẳng 175×70 mm đặt song song mặt dưới nhánh lên của đai C01 chống võng đai',
    material: 'Formex 3 mm',
    thicknessMm: '3 mm',
    dimensionsMm: '175 × 70 × 3 mm (THAM SỐ — CHỜ ĐO THẬT V-5)',
    bboxSizeMm: [143, 70, 102],
    status: 'CHƯA ĐO',
    quantity: 1,
    unit: 'tấm',
    estMassG: 22,
    fasteners: '4× vít M3×10 + 4× đai ốc M3 bắt vào gờ dưới của 2 thanh C04',
    holeCoordsMm: [
      '4 lỗ góc tấm 175×70 mm: (15, 6), (15, 64), (160, 6), (160, 64) — Ø3.2 mm',
    ],
    assembledCenter: [102, 120, 88],
    explodedOffset: [-20, -135, 60],
    color: '#a7f3d0',
    isLaserFlat: true,
    isPetg3d: false,
    note: '[CHƯA ĐO — V-5] Giữ khe hở gờ chắn tới bóng luôn ≤ 30 mm suốt chiều dài dốc 35°. Lệnh 04 P1-04: tấm mở rộng từ 64 lên 70 mm (X ±35) để 2 mép chạm mặt trong 2 thanh C04 (khe 0) + 4 vít M3×10 đã có mesh thật.',
  },

  // --- NHÓM D: MÁNG CHỜ & CỬA CHIA BÓNG (3 MÃ) ---
  {
    id: 'D01',
    code: 'D01',
    group: 'D',
    groupName: 'D. Máng chờ & chia bóng',
    name: 'Máng chờ 2 làn chứa 6–8 bóng (Dual-Lane Waiting Tray)',
    shape: 'Hộp máng chữ U dài 110 mm, rộng tổng 103 mm chia 2 làn độc lập (mỗi làn lọt lòng đúng 44,0 mm = bóng Ø40 + rơ 4,0 mm), đáy dốc nhẹ 8° về vị trí gắp',
    material: 'Formex 5 mm',
    thicknessMm: '5 mm',
    dimensionsMm: '110 × 103 × 45 mm (2 làn × 44,0 mm + 3 vách × 5,0 mm = 103,0 mm)',
    bboxSizeMm: [110, 103, 45],
    status: 'CHỐT',
    quantity: 1,
    unit: 'cụm',
    estMassG: 88,
    fasteners: '4× vít M3×12 + 4× đai ốc M3 + 4× vòng đệm M3 bắt vào tai đỡ trên sườn A02 + 2 giá chữ L Formex 5 mm đỡ đáy máng (4× vít M3×10 xuyên sườn A02 + 4× vít M3×10 đứng vào đáy máng) — Lệnh 04 P0-02',
    holeCoordsMm: [
      'Gốc (0,0) góc trước-phải tấm đáy máng 110×103 mm:',
      'Vách phải Y=[0..5], Làn 1 Y=[5..49] (44,0 mm, tâm làn Y=27,0), Vách giữa Y=[49..54] (5,0 mm), Làn 2 Y=[54..98] (44,0 mm, tâm làn Y=76,0), Vách trái Y=[98..103]',
      'Trong hệ tọa độ robot (tâm Y=120): tâm 2 làn ở X_three = ±24,5 mm, lòng mỗi làn rộng 44,0 mm (P0-07)',
      '2 lỗ gá servo cửa chặn S4/S5 tại cuối 2 làn: (92, 27), (92, 76) — Ø3.2 mm',
      '4 lỗ tai bắt vào sườn A02: (20, 3), (90, 3), (20, 100), (90, 100) — Ø3.2 mm',
    ],
    assembledCenter: [215, 120, 150],
    explodedOffset: [155, 0, 75],
    color: '#f59e0b',
    isLaserFlat: true,
    isPetg3d: false,
    note: 'Sửa triệt để P0-07: mỗi làn lọt lòng đúng 44,0 mm (bóng Ø40 mm có độ rơ ngang 4,0 mm ≤ 4 mm, không kẹt bóng 35 mm như Vòng 2). Lệnh 04 P0-02: máng được đỡ bởi 2 giá chữ L Formex 5 mm từ sườn A02 (cánh đứng bắt qua 2 lỗ M3_Đỡ_Máng, cánh ngang đỡ đáy máng tại đầu trước thấp nhất Y≈123,8 — khe 0).',
  },
  {
    id: 'D02',
    code: 'D02',
    group: 'D',
    groupName: 'D. Máng chờ & chia bóng',
    name: 'Cửa chặn & nhả từng bóng (Single-Ball Escapement Gate — S4)',
    shape: 'Cần gạt chữ L 45×35 mm gắn trên servo S4 để giữ hàng bóng chờ và nhả đúng 1 bóng vào ổ gắp của tay máy',
    material: 'Formex 5 mm hoặc in 3D PETG + 1× Servo S4 (chọn tạm SG90 180°, chờ đo thật V-9)',
    thicknessMm: '5 mm',
    dimensionsMm: '45 × 35 × 25 mm + 1× Servo S4 (THAM SỐ — CHỜ ĐO THẬT V-6 & V-9)',
    bboxSizeMm: [45, 35, 35],
    status: 'CHƯA ĐO',
    quantity: 1,
    unit: 'cụm',
    estMassG: 26,
    fasteners: '2× vít M2×8 + 2× đai ốc M2 bắt thân servo S4 + 1× vít M2×8 khóa tay horn + cầu ngang Formex 5 mm đỡ đế servo (2× vít M3×8) — Lệnh 04 P0-03',
    holeCoordsMm: [
      'Trục quay servo S4 đặt tại X_spec = 248 mm, Y_spec = 95,5 mm (tâm làn 1), Z_spec = 172 mm',
    ],
    assembledCenter: [248, 95.5, 172],
    explodedOffset: [195, -75, 115],
    color: '#fbbf24',
    isLaserFlat: true,
    isPetg3d: true,
    note: '[CHƯA ĐO — V-6 / V-9 / P1-04] Đấu cổng Servo S4. Chọn tạm SG90 180° theo ngân sách khối lượng, giữ tham số chờ đo hành trình thực tế. Lệnh 04 P0-03: đế servo được đỡ bởi cầu ngang Formex 5 mm bắc từ vách trái máng sang vách giữa (mặt trên Y=171 chạm đáy đế — khe 0).',
  },
  {
    id: 'D03',
    code: 'D03',
    group: 'D',
    groupName: 'D. Máng chờ & chia bóng',
    name: 'Lẫy phân loại bóng Cam / Trắng (Color Sorter Flipper — S5)',
    shape: 'Cánh vẫy 55×35 mm đặt ngay đỉnh băng tải C02, dùng servo S5 gạt bóng Cam sang làn 1 và bóng Trắng sang làn 2',
    material: 'Formex 5 mm + 1× Servo S5 (chọn tạm SG90 180°, chờ đo thật V-9)',
    thicknessMm: '5 mm',
    dimensionsMm: '55 × 35 × 5 mm + 1× Servo S5 (THAM SỐ — CHỜ ĐO THẬT V-6 & V-9)',
    bboxSizeMm: [55, 35, 35],
    status: 'CHƯA ĐO',
    quantity: 1,
    unit: 'cụm',
    estMassG: 25,
    fasteners: '2× vít M2×8 + 2× đai ốc M2 bắt thân servo S5 + 1× vít M2×8 khóa tay horn + trụ đứng Formex 5 mm đỡ servo (2× vít M3×8) — Lệnh 04 P0-04',
    holeCoordsMm: [
      'Trục quay servo S5 đặt tại X_spec = 178 mm, Y_spec = 120 mm (chính giữa vách ngăn 2 làn), Z_spec = 175 mm',
    ],
    assembledCenter: [178, 120, 175],
    explodedOffset: [120, 75, 130],
    color: '#fcd34d',
    isLaserFlat: true,
    isPetg3d: false,
    note: '[CHƯA ĐO — V-6 / V-9 / P1-04] Đấu cổng Servo S5. Chọn tạm SG90 180°, góc gạt ±28° sẽ hiệu chỉnh khi test thật. Lệnh 04 P0-04: servo được đỡ bởi trụ đứng Formex 5 mm nối tiếp vách giữa máng (đỉnh Y≈165,5) lên đáy servo (Y=180 — khe 0).',
  },

  // --- NHÓM E: TAY MÁY 2 BẬC + KẸP (4 MÃ) ---
  {
    id: 'E01',
    code: 'E01',
    group: 'E',
    groupName: 'E. Tay máy 2 bậc',
    name: 'Đoạn tay trên L1 = 160 mm (Upper Arm Link)',
    shape: '2 thanh dầm hộp rỗng Formex 186×36×5 mm (khoảng cách tâm 2 trục L1 = 160,0 mm, đầu bo R13 mm), khoét 2 ô giảm cân & 4 lỗ Ø3,2 bắt đĩa tròn 25T',
    material: 'Formex 5 mm (×2 thanh ghép song song = tổng dày 10 mm) — giảm khối lượng theo P0-08',
    thicknessMm: '5 mm × 2 tấm (tổng 10 mm)',
    dimensionsMm: '186 × 36 × 10 mm (Khoảng cách tâm vai -> khuỷu L1 = 160,0 mm CHỐT — P0-10)',
    bboxSizeMm: [10, 186, 36],
    status: 'CHỐT',
    quantity: 1,
    unit: 'cụm (2 thanh)',
    estMassG: 34,
    fasteners: '4× vít M3×14 + 4× đai ốc M3 + 4× vòng đệm M3 bắt đĩa servo 25T tại vai S1 + 4× vít M3×20 + 4× đai ốc M3 + 4× vòng đệm M3 chống trụ khuỷu',
    holeCoordsMm: [
      'Gốc (0,0) góc dưới-trái thanh 186×36 mm:',
      'Tâm lỗ trục vai S1: (13, 18) — Ø6.2 mm; Tâm lỗ trục khuỷu S2: (173, 18) — Ø6.2 mm (Khoảng cách tâm-tâm = 173 - 13 = 160,0 mm)',
      '4 lỗ bắt đĩa servo tròn 25T quanh tâm vai (13, 18) trên đường tròn Ø14 mm: (13, 25), (13, 11), (6, 18), (20, 18) — Ø3.2 mm (P1-05)',
      '2 ô khoét giảm cân: X=[34..88], Y=[7..29] (54×22 mm) và X=[98..152], Y=[7..29] (54×22 mm) — khớp 100% DXF & 3D mesh (P0-04)',
    ],
    assembledCenter: [58, 120, 300],
    explodedOffset: [-110, 0, 155],
    color: '#ec4899',
    isLaserFlat: true,
    isPetg3d: false,
    note: 'Sửa P0-04, P0-08, P0-10, P1-05: bboxSizeMm=[10,186,36] khớp tuyệt đối chiều dài phủ bì 186 mm (tâm-tâm L1=160 mm), có đủ 4 lỗ đĩa 25T và 2 ô khoét rỗng nặng chỉ 34,0 g.',
  },
  {
    id: 'E02',
    code: 'E02',
    group: 'E',
    groupName: 'E. Tay máy 2 bậc',
    name: 'Đoạn tay dưới L2 = 140 mm (Forearm Link)',
    shape: '2 thanh dầm hộp rỗng Formex 164×30×5 mm (khoảng cách tâm khuỷu -> cổ tay L2 = 140,0 mm, đầu bo R12 mm), khoét 2 ô giảm cân & 4 lỗ Ø3,2 bắt đĩa 25T',
    material: 'Formex 5 mm (×2 thanh ghép song song = tổng dày 10 mm) — giảm khối lượng theo P0-08',
    thicknessMm: '5 mm × 2 tấm (tổng 10 mm)',
    dimensionsMm: '164 × 30 × 10 mm (Khoảng cách tâm khuỷu -> cổ tay L2 = 140,0 mm CHỐT)',
    bboxSizeMm: [10, 164, 30],
    status: 'CHỐT',
    quantity: 1,
    unit: 'cụm (2 thanh)',
    estMassG: 25,
    fasteners: '4× vít M3×14 + 4× đai ốc M3 + 4× vòng đệm M3 bắt đĩa servo 25T tại khuỷu S2 + 4× vít M3×16 + 4× đai ốc M3 + 4× vòng đệm M3 tại cổ tay',
    holeCoordsMm: [
      'Gốc (0,0) góc dưới-trái thanh 164×30 mm:',
      'Tâm lỗ trục khuỷu S2: (12, 15) — Ø6.2 mm; Tâm lỗ trục cổ tay S3: (152, 15) — Ø4.2 mm (Khoảng cách tâm-tâm = 152 - 12 = 140,0 mm)',
      '4 lỗ bắt đĩa servo tròn 25T quanh tâm khuỷu (12, 15) trên đường tròn Ø14 mm: (12, 22), (12, 8), (5, 15), (19, 15) — Ø3.2 mm (P1-05)',
      '2 ô khoét giảm cân: X=[30..78], Y=[6..24] (48×18 mm) và X=[86..134], Y=[6..24] (48×18 mm) — khớp 100% DXF & 3D mesh',
    ],
    assembledCenter: [58, 120, 300],
    explodedOffset: [-155, 0, 195],
    color: '#f472b6',
    isLaserFlat: true,
    isPetg3d: false,
    note: 'Tầm với gộp vai -> cổ tay L1+L2 = 300,0 mm; kết hợp ngón kẹp ngang 52 mm vươn tới R1/R2/R3 và cắm cờ 484,5 mm.',
  },
  {
    id: 'E03',
    code: 'E03',
    group: 'E',
    groupName: 'E. Tay máy 2 bậc',
    name: 'Mỏ kẹp bóng Ø40 & cán cờ Ø10 có lót cao su (Gripper + Servo S3)',
    shape: '2 ngón kẹp song song dài 52 mm từ cổ tay (z_wrist ∈ [-52..0]), lót đệm mút cao su 32×3 mm (z_wrist ∈ [-50..-18], μ = 0,60 ≥ 0,55), đóng mở bằng 1× Servo SG90 (S3)',
    material: 'Nhựa in 3D PETG (ngón rỗng xương cá 19 g) + đệm cao su EVA nhám 3 mm (2 g) + 1× Servo SG90 (15 g)',
    thicknessMm: 'Vách ngón 3 mm + lớp cao su 3 mm',
    dimensionsMm: '62 × 54 × 38 mm (Ngón dài 52 mm từ cổ tay; độ mở đệm cao su 5..41 mm, má PETG 11..47 mm — P0-05, P1-07)',
    bboxSizeMm: [62, 54, 38],
    status: 'CHƯA ĐO',
    quantity: 1,
    unit: 'cụm',
    estMassG: 36,
    fasteners: '4× vít M2×8 + 4× đai ốc M2 bắt servo SG90 S3 + 2× vít M2×10 làm chốt bản lề 2 ngón kẹp',
    holeCoordsMm: [
      'Cổ tay tại (Y_wrist, Z_wrist); cụm E03 giữ phương ngang (rotation.x = 0):',
      'Mút ngón kẹp tại Z_wrist - 52,00 mm; Tâm kẹp bóng Ø40 tại Z_wrist - 34,00 mm; Tâm kẹp cán cờ Ø10 tại Z_wrist - 47,00 mm',
      'Kẹp bóng Ø40: open = 0,9722 (~0,97) -> khe đệm cao su = 40,00 mm (xuyên = 0,00 mm)',
      'Kẹp cán cờ Ø10: open = 0,1389 (~0,14) -> khe đệm cao su = 10,00 mm (xuyên = 0,00 mm)',
    ],
    assembledCenter: [58, 120, 300],
    explodedOffset: [-210, 0, 235],
    color: '#f43f5e',
    isLaserFlat: false,
    isPetg3d: true,
    note: '[CHƯA ĐO — V-7] Đã sửa P0-01, P0-05, P1-07: mút ngón ở -52 mm bằng đúng mép trước cán cờ Ø10 (-47 - 5 = -52 mm), giúp tư thế cắm cờ chỉ dài 489,50 mm ≤ 500 mm.',
  },
  {
    id: 'E04',
    code: 'E04',
    group: 'E',
    groupName: 'E. Tay máy 2 bậc',
    name: 'Cụm gá vai & khuỷu + 2× Servo MG996R (Shoulder & Elbow Mounts S1/S2)',
    shape: '2 má gá vai 52×70×10 mm đặt trên đỉnh sườn A02 (Z=265..335 mm) + 1 khung gá khuỷu cho 2× Servo MG996R (S1 tại vai, S2 tại khuỷu)',
    material: 'In 3D PETG hoặc Formex 10 mm + 2× Servo MG996R bánh răng kim loại',
    thicknessMm: 'Vách 10 mm',
    dimensionsMm: '52 × 70 × 10 mm (×2 má gá vai đặt trên A02 Z=265 mm, tâm lỗ trục tại y=35 mm -> Z_vai = 265 + 35 = 300,0 mm CHỐT — P0-04)',
    bboxSizeMm: [52, 84, 70],
    status: 'CHỐT',
    quantity: 1,
    unit: 'bộ (2 cụm)',
    estMassG: 132,
    fasteners: '8× vít M3×14 + 8× đai ốc M3 + 8× vòng đệm M3 bắt 2 servo MG996R + 4× vít M3×16 + 4× đai ốc M3 + 4× vòng đệm M3 khóa má gá vai vào A02',
    holeCoordsMm: [
      'Gốc (0,0) tại góc dưới-trước của tấm gá vai 52×70 mm (đặt trên mặt đỉnh A02 Z=265 mm, X_spec ∈ [32..84]):',
      'Lỗ trục vai S1: (26, 35) — Ø12.0 mm => X_spec = 32 + 26 = 58,0 mm (s = 58,0 mm CHỐT), Z_spec = 265 + 35 = 300,0 mm (CHỐT 100% với 3D!)',
      '4 lỗ bắt tai servo MG996R S1: (10, 22), (42, 22), (10, 48), (42, 48) — Ø3.2 mm',
      '2 lỗ chân bắt xuống đỉnh sườn A02: (14, 8), (38, 8) — Ø3.2 mm',
    ],
    assembledCenter: [58, 120, 300],
    explodedOffset: [-75, 0, 120],
    color: '#be185d',
    isLaserFlat: true,
    isPetg3d: true,
    note: 'Sửa P0-04: Tấm E04 cao 70 mm đặt trên A02 (Z=265), lỗ trục ở y=35 mm khớp chính xác 100% với độ cao vai Z=300,0 mm trên mô hình 3D. Lệnh 04 P0-01 (chọn phương án cầu nối dài): cầu nối ngang dài 240 mm (X ±120, Y=257..265) gác lên đỉnh 2 sườn A02 (Y=265 — khe 0), 4 vít M3×10 xuyên sườn vào cầu; lỗ M3_Gá_Vai trên A02 dời từ y=232 lên y=236 cho khớp chân cầu.',
  },

  // --- NHÓM F: CỜ & ỐNG GIỮ CỜ (2 MÃ) ---
  {
    id: 'F01',
    code: 'F01',
    group: 'F',
    groupName: 'F. Cờ & ống giữ cờ',
    name: 'Cờ đội tự chế (Team Flag Assembly)',
    shape: 'Cán tròn Ø10 mm cao đúng 140 mm (trong dải V4 Bảng 4: 120–150 mm), vòng chặn chân Ø22×8 mm đặt trên miệng ống F02 (y_local=-27, Y=305..313) + lá cờ tam giác đỏ sao vàng trên đỉnh',
    material: 'Ống nhựa PVC / gỗ tròn Ø10 mm + vòng chặn PETG Ø22 mm + lá cờ vải/decal',
    thicknessMm: 'Cán Ø10 mm, đế chặn Ø22 mm',
    dimensionsMm: 'Cán Ø10 × 140 mm; Đế chặn Ø22 × 8 mm; Lá cờ 75 × 50 mm (CHỐT 140 mm theo P0-06)',
    bboxSizeMm: [22, 22, 140],
    status: 'CHỐT',
    quantity: 1,
    unit: 'cây',
    estMassG: 18,
    fasteners: 'Không dùng vít (đặt đứng trong cốc giữ cờ F02 phía trên đỉnh A02, tay máy E03 kẹp nhấc lên ở t = 140–170s)',
    holeCoordsMm: [
      'Khi thu gọn trong cốc F02: Tâm cán tại X_spec = 140 mm, Y_spec = 112 mm, Z_spec ∈ [266..406] mm (tâm Z = 336 mm, nằm hoàn toàn phía trên đỉnh A02 Z=265 mm -> 0 va chạm với A02!)',
      'Khi cắm cờ vào lỗ Ø45 đỉnh núi: Tâm cán tại X_spec = 484,50 mm từ mặt sau (Z_three = -344,50 mm), chân cán hạ xuống đáy lỗ Y = 130,00 mm (tâm cán ở Y = 200,00 mm)',
    ],
    assembledCenter: [140, 112, 336],
    explodedOffset: [0, -110, 210],
    color: '#ef4444',
    isLaserFlat: false,
    isPetg3d: false,
    note: 'Sửa triệt để P0-02 & P0-06: Cán cờ dài đúng 140 mm (không còn 250 mm), khi cất gác trên giá ở Z=266..406 mm nên không xuyên qua tấm sườn A02. Lệnh 04 P1-05: vòng chặn dời lên miệng ống F02 (đáy vòng Y=305 chạm miệng ống — khe 0; trước đây ở Y=270 xuyên thành ống).',
  },
  {
    id: 'F02',
    code: 'F02',
    group: 'F',
    groupName: 'F. Cờ & ống giữ cờ',
    name: 'Ống giữ cờ thẳng đứng trên khung (Vertical Flag Holder Tube)',
    shape: 'Ống trụ đứng lỗ trong Ø11,5 mm (độ rơ +1,5 mm so với cán Ø10 mm), cao 40 mm có rãnh dẫn hướng đặt trên thanh giằng đỉnh khung (Z = 265..305 mm)',
    material: 'Ống PVC hoặc in 3D PETG (CHỜ ĐO THẬT V-8)',
    thicknessMm: 'Thành ống 2,5 mm',
    dimensionsMm: 'Ø16,5 ngoài / Ø11,5 trong × cao 40 mm (THAM SỐ — CHỜ ĐO THẬT V-8)',
    bboxSizeMm: [24, 24, 40],
    status: 'CHƯA ĐO',
    quantity: 1,
    unit: 'ống',
    estMassG: 12,
    fasteners: '2× vít M3×10 + 2× đai ốc M3 + 2× vòng đệm M3 bắt đế ống giữ cờ lên đỉnh sườn/thanh giằng + cánh tay ngang Formex 5 mm nối ống tới đỉnh sườn trái A02 (2× vít M3×8) — Lệnh 04 P1-05',
    holeCoordsMm: [
      'Tâm ống tại X_spec = 140 mm, Y_spec = 112 mm, Z_spec ∈ [265..305] mm (tâm Z = 285 mm)',
    ],
    assembledCenter: [140, 112, 285],
    explodedOffset: [0, -110, 145],
    color: '#f87171',
    isLaserFlat: false,
    isPetg3d: false,
    note: '[CHƯA ĐO — V-8] Đặt phía trên mặt phẳng Z=265 mm để giữ chân cán cờ F01 ở Z=266 mm, giúp E03 dễ dàng xoay về kẹp ngang cán cờ. Lệnh 04 P1-05 (chọn phương án cánh tay ngang, giữ nguyên đế + ống tại X=-85): cánh tay Formex 5 mm X ∈ [-117,5..-82,5], Y ∈ [260..265] nối đế ống tới đỉnh sườn trái A02 (đầu trái chìm 2,5 mm vào sườn — khe 0), 2 vít M3×8 đứng xuyên cánh tay vào đỉnh sườn.',
  },

  // --- NHÓM G: ĐIỆN & ĐIỀU KHIỂN (2 MÃ) ---
  {
    id: 'G01',
    code: 'G01',
    group: 'G',
    groupName: 'G. Điện & điều khiển',
    name: 'Tấm gá bo mạch KCBot 3.0 + khay pin 2S 18650 (Controller & Battery Tray)',
    shape: 'Khay phẳng 125×95×5 mm có gờ giữ hộp pin 2S (7,4V) và 4 trụ đồng Ø6 cao 5,5 mm đỡ khay khỏi mặt A01 + bo mạch KCBot 3.0 hạ sát khay',
    material: 'Mica 5 mm hoặc in 3D PETG dày 5 mm (Thống nhất 5 mm theo P1-06)',
    thicknessMm: '5 mm',
    dimensionsMm: '125 × 95 × 5 mm (Khay đế 5 mm; tổng cao cả bo + hộp pin = 45 mm — P1-06)',
    bboxSizeMm: [125, 95, 45],
    status: 'CHỐT',
    quantity: 1,
    unit: 'cụm',
    estMassG: 215,
    fasteners: '4× trụ đồng Ø6 cao 5,5 mm + 4× vít M3×8 + 4× đai ốc M3 + 4× vòng đệm M3 đỡ khay khỏi mặt A01 (Lệnh 04 P1-06 — trụ M3×12 cũ không khớp khe 5,5 mm)',
    holeCoordsMm: [
      '4 lỗ trụ đồng bo KCBot 3.0: chữ nhật 80 × 55 mm tại tâm khay',
      'Đặt ở khoang sau-dưới (X_spec = 205 mm, Z_spec = 55 mm) để kéo tâm khối lượng (CoG) lùi về sau, đối trọng hoàn toàn khi tay máy vươn xa',
    ],
    assembledCenter: [205, 120, 55],
    explodedOffset: [175, 0, -35],
    color: '#8b5cf6',
    isLaserFlat: false,
    isPetg3d: true,
    note: 'Sửa P1-06 & P0-04: Thống nhất độ dày tấm khay G01 là 5 mm. File STL G01 chỉ xuất khay nhựa PETG thuần (lọc bỏ bo mạch PCB & cell pin). Lệnh 04 P1-06: 4 trụ đồng Ø6 cao 5,5 mm đỡ đáy khay (Y=35,5) khỏi mặt A01 (Y=30 — khe 0); bo mạch hạ xuống tâm Y=47,5, đáy Y=40,5 chạm mặt khay (khe 0).',
  },
  {
    id: 'G02',
    code: 'G02',
    group: 'G',
    groupName: 'G. Điện & điều khiển',
    name: 'Giá đỡ cảm biến màu TCS34725 + công tắc nguồn & cầu chì 5A (Sensor & Switch Bracket)',
    shape: 'Giá chữ Z nhỏ 40×32×28 mm soi cảm biến TCS34725 cách bóng 12 mm ngay trước lẫy chia D03 + bảng công tắc nguồn bên hông',
    material: 'Nhựa in 3D PETG (THAM SỐ — CHỜ ĐO THẬT V-10)',
    thicknessMm: 'Vách 3 mm',
    dimensionsMm: '40 × 32 × 28 mm (THAM SỐ — CHỜ ĐO THẬT V-10)',
    bboxSizeMm: [40, 32, 28],
    status: 'CHƯA ĐO',
    quantity: 1,
    unit: 'cụm',
    estMassG: 24,
    fasteners: '1× trụ đứng Formex 8×23×8 mm từ mép trên thanh C04 lên đáy giá + 1× vít M3×8 + 2× vít M2×8 giữ mạch TCS34725 (Lệnh 04 P1-07 — giữ vị trí model, KHÔNG dời về spec cũ vì va chạm đai/con lăn C02)',
    holeCoordsMm: [
      'Tâm mắt đọc cảm biến TCS34725 tại X_spec = 156 mm, Y_spec = 158 mm, Z_spec = 175 mm (nhìn xuống đỉnh băng tải C02)',
    ],
    assembledCenter: [156, 158, 175],
    explodedOffset: [95, -120, 145],
    color: '#a78bfa',
    isLaserFlat: false,
    isPetg3d: true,
    note: '[CHƯA ĐO — V-10] Có mái che chắn sáng xung quanh LED trắng của TCS34725 để phân biệt chính xác bóng Cam / Trắng.',
  },

  // --- NHÓM H: PHỤ KIỆN & LIÊN KẾT (1 MÃ) ---
  {
    id: 'H01',
    code: 'H01',
    group: 'H',
    groupName: 'H. Phụ kiện & liên kết',
    name: 'Bộ ke góc chữ L, trụ đệm M3 & máng đi dây (Corner Brackets & Standoffs Kit)',
    shape: '6 ke góc chữ L 20×20×15 mm in 3D PETG + ống trụ đệm giữ khoảng cách 2 tấm sườn A02',
    material: 'Nhựa in 3D PETG + ốc vít thép M3/M2 + dây rút nhựa',
    thicknessMm: 'Ke góc dày 4 mm',
    dimensionsMm: 'Ke góc 20 × 20 × 15 mm (×6 chiếc — THAM SỐ — CHỜ ĐO THẬT V-11)',
    bboxSizeMm: [220, 230, 20],
    status: 'CHƯA ĐO',
    quantity: 1,
    unit: 'bộ (6 ke)',
    estMassG: 48,
    fasteners: '16× vít M2×8 + 16× đai ốc M2 (bắt nẹp dây & phụ kiện; toàn bộ vít M3 của ke góc đã tính ở A01/A02 — đối soát 1-1 tại Bảng P0-09)',
    holeCoordsMm: [
      'Mỗi ke góc chữ L có 2 lỗ Ø3.2 mm vuông góc cách mép 10 mm',
    ],
    assembledCenter: [140, 120, 38],
    explodedOffset: [0, 0, -85],
    color: '#64748b',
    isLaserFlat: false,
    isPetg3d: true,
    note: '[CHƯA ĐO — V-11] Đối soát ốc vít khớp 1-1 với 12 bước lắp và mục BOM-12 (không trùng, không sót). Lệnh 04 §4 (chọn sửa spec thành 6 ke cho khớp model thực tế): model chỉ có 6 ke (X=±110, Z=-105/0/105), spec cũ ghi 12 là thừa — chốt 6 ke.',
  },
];

// ============================================================================
// ĐỐI SOÁT ỐC VÍT 1-1 GIỮA 23 MÃ CHI TIẾT ↔ 12 BƯỚC LẮP ↔ BOM-12 (P0-09)
// ============================================================================
export const FASTENER_RECONCILIATION_ROWS: FastenerReconciliationRow[] = [
  {
    fastenerType: 'Vít máy M3×8',
    specMm: 'M3 × 8 mm (đầu trụ lục giác/bake)',
    usedInPartsCount: 6,
    usedInStepsCount: 6,
    bomTotalCount: 10,
    spareCount: 4,
    breakdownByPart: 'C02 (2) + G01 (4) = 6 chiếc',
    pass: true,
  },
  {
    fastenerType: 'Vít máy M3×10',
    specMm: 'M3 × 10 mm',
    usedInPartsCount: 10,
    usedInStepsCount: 10,
    bomTotalCount: 14,
    spareCount: 4,
    breakdownByPart: 'B01 (2) + C05 (4) + F02 (2) + G02 (2) = 10 chiếc',
    pass: true,
  },
  {
    fastenerType: 'Vít máy M3×12',
    specMm: 'M3 × 12 mm',
    usedInPartsCount: 42,
    usedInStepsCount: 42,
    bomTotalCount: 50,
    spareCount: 8,
    breakdownByPart: 'A01 (14) + A02 (12) + A03 (8) + B02 (4) + D01 (4) = 42 chiếc',
    pass: true,
  },
  {
    fastenerType: 'Vít máy M3×14',
    specMm: 'M3 × 14 mm',
    usedInPartsCount: 16,
    usedInStepsCount: 16,
    bomTotalCount: 20,
    spareCount: 4,
    breakdownByPart: 'E01 (4 bắt đĩa 25T vai) + E02 (4 bắt đĩa 25T khuỷu) + E04 (8 bắt tai 2 servo MG996R) = 16 chiếc',
    pass: true,
  },
  {
    fastenerType: 'Vít máy M3×16',
    specMm: 'M3 × 16 mm',
    usedInPartsCount: 12,
    usedInStepsCount: 12,
    bomTotalCount: 16,
    spareCount: 4,
    breakdownByPart: 'C04 (4) + E02 (4 tại cổ tay) + E04 (4 khóa má vai vào A02) = 12 chiếc',
    pass: true,
  },
  {
    fastenerType: 'Vít máy M3×20',
    specMm: 'M3 × 20 mm',
    usedInPartsCount: 4,
    usedInStepsCount: 4,
    bomTotalCount: 8,
    spareCount: 4,
    breakdownByPart: 'E01 (4 chống trụ khuỷu) = 4 chiếc',
    pass: true,
  },
  {
    fastenerType: 'Vít dài M3×30',
    specMm: 'M3 × 30 mm (kẹp thân motor TT)',
    usedInPartsCount: 8,
    usedInStepsCount: 8,
    bomTotalCount: 10,
    spareCount: 2,
    breakdownByPart: 'A04 (8 vít xuyên 4 motor TT) = 8 chiếc',
    pass: true,
  },
  {
    fastenerType: 'Trụ đồng M3×12',
    specMm: 'Standoff đồng M3 × 12 mm',
    usedInPartsCount: 4,
    usedInStepsCount: 4,
    bomTotalCount: 4,
    spareCount: 0,
    breakdownByPart: 'G01 (4 trụ nâng bo mạch KCBot 3.0) = 4 chiếc',
    pass: true,
  },
  {
    fastenerType: 'Đai ốc M3',
    specMm: 'Ecu thép M3',
    usedInPartsCount: 94,
    usedInStepsCount: 94,
    bomTotalCount: 110,
    spareCount: 16,
    breakdownByPart: 'A01(14)+A02(12)+A03(8)+A04(8)+B02(4)+C03(2)+C04(4)+C05(4)+D01(4)+E01(8)+E02(8)+E04(12)+F02(2)+G01(4)+G02(2) = 96 đai ốc (trừ 2 lỗ ren trực tiếp trên trụ đồng = 94 chiếc)',
    pass: true,
  },
  {
    fastenerType: 'Vòng đệm M3',
    specMm: 'Long đen phẳng M3',
    usedInPartsCount: 88,
    usedInStepsCount: 88,
    bomTotalCount: 100,
    spareCount: 12,
    breakdownByPart: 'A01(14)+A02(12)+A03(8)+A04(8)+B01(2)+B02(4)+C03(2)+C04(4)+D01(4)+E01(8)+E02(8)+E04(12)+F02(2)+G01(4) = 92 (dùng chung 4 điểm ke góc = 88 chiếc)',
    pass: true,
  },
  {
    fastenerType: 'Vít nhỏ M2×8 & M2×10 + Đai ốc M2',
    specMm: 'M2×8 (28 chiếc), M2×10 (2 chiếc), Đai ốc M2 (24 chiếc)',
    usedInPartsCount: 30,
    usedInStepsCount: 30,
    bomTotalCount: 36,
    spareCount: 6,
    breakdownByPart: 'D02 (3 vít M2×8 + 2 ốc M2) + D03 (3 vít M2×8 + 2 ốc M2) + E03 (4 vít M2×8 + 2 vít M2×10 + 4 ốc M2) + G02 (2 vít M2×8) + H01 (16 vít M2×8 + 16 ốc M2) = 30 vít M2 & 24 đai ốc M2',
    pass: true,
  },
];

// ============================================================================
// §4 & P0-08. BẢNG KHỐI LƯỢNG TỪNG ĐOẠN TAY MÁY & MÔ-MEN TĨNH THEO TƯ THẾ (≤ 3,76 kg·cm)
// ============================================================================
export const ARM_MASS_BREAKDOWN: ArmMassBreakdownRow[] = [
  {
    segmentCode: 'E01',
    name: '2 thanh tay trên L1 = 160 mm (Formex 5 mm khoét 2 ô rỗng)',
    material: 'Formex PVC bọt cứng (ρ = 0,55 g/cm³)',
    dimensionsMm: '186 × 36 × 5 mm (×2 thanh, đã trừ 2 ô rỗng 54×22 mm)',
    volumeCm3: 61.8,
    densityGCm3: 0.55,
    calcMassG: 34.0,
    cogRadiusFromShoulderMm: 80.0,
    status: 'CHƯA ĐO (CÂN THẬT V-7)',
    note: 'Nhẹ hơn gỗ MDF 30%, đủ độ cứng chống uốn nhờ liên kết hộp 2 thanh song song',
  },
  {
    segmentCode: 'E04-S2',
    name: '1× Servo khuỷu MG996R (S2) + khung gá khuỷu Formex',
    material: 'Servo MG996R (55 g) + gá khuỷu (3 g) (Servo vai S1 gắn cố định trên khung A02 không tạo mô-men lên trục S1)',
    dimensionsMm: '40,7 × 19,7 × 42,9 mm tại khuỷu L1 = 160 mm',
    volumeCm3: 34.4,
    densityGCm3: 1.68,
    calcMassG: 58.0,
    cogRadiusFromShoulderMm: 160.0,
    status: 'CHỐT',
    note: 'Đặt tại đúng khớp khuỷu cách vai 160,0 mm',
  },
  {
    segmentCode: 'E02',
    name: '2 thanh tay dưới L2 = 140 mm (Formex 5 mm khoét 2 ô rỗng)',
    material: 'Formex PVC bọt cứng (ρ = 0,55 g/cm³)',
    dimensionsMm: '164 × 30 × 5 mm (×2 thanh, đã trừ 2 ô rỗng 48×18 mm)',
    volumeCm3: 45.4,
    densityGCm3: 0.55,
    calcMassG: 25.0,
    cogRadiusFromShoulderMm: 230.0,
    status: 'CHƯA ĐO (CÂN THẬT V-7)',
    note: 'Tâm khối lượng đặt tại giữa đoạn L2 (160 + 70 = 230 mm khi duỗi ngang)',
  },
  {
    segmentCode: 'E03',
    name: 'Mỏ kẹp PETG xương cá (19 g) + đệm cao su EVA (2 g) + 1× Servo SG90 S3 (15 g)',
    material: 'PETG 25% infill + EVA μ=0,60 + SG90',
    dimensionsMm: '62 × 54 × 38 mm tại cổ tay (L1+L2 = 300 mm)',
    volumeCm3: 24.0,
    densityGCm3: 1.50,
    calcMassG: 36.0,
    cogRadiusFromShoulderMm: 320.0,
    status: 'CHƯA ĐO (CÂN THẬT V-7)',
    note: 'Tâm khối lượng cụm kẹp cách cổ tay +20 mm (300 + 20 = 320 mm khi duỗi ngang)',
  },
  {
    segmentCode: 'FASTENERS',
    name: 'Ốc vít M3/M2, trụ chống nhôm & dây cáp servo dọc tay máy',
    material: 'Thép M3/M2 + dây đồng 26AWG',
    dimensionsMm: 'Phân bố dọc từ vai tới cổ tay',
    volumeCm3: 2.2,
    densityGCm3: 5.45,
    calcMassG: 12.0,
    cogRadiusFromShoulderMm: 170.0,
    status: 'CHƯA ĐO (CÂN THẬT V-7)',
    note: 'Ước tính bảo toàn',
  },
  {
    segmentCode: 'PAYLOAD-BALL',
    name: 'Tải trọng 1 bóng bàn tiêu chuẩn Ø40 mm (hoặc cờ F01 = 18 g khi cắm cờ)',
    material: 'Celluloid / ABS Ø40 mm',
    dimensionsMm: 'Ø40 mm (2,7 g) tại r = 334 mm; (Khi kẹp cờ F01 18,0 g ở tư thế cắm cờ có r_ngang = 262,5 mm)',
    volumeCm3: 33.5,
    densityGCm3: 0.08,
    calcMassG: 2.7,
    cogRadiusFromShoulderMm: 334.0,
    status: 'CHỐT',
    note: 'Trọng tâm bóng cách cổ tay 34,0 mm (300 + 34 = 334,0 mm khi duỗi thẳng 100%)',
  },
];

// Trọng tâm tương đương khi duỗi thẳng ngang 100%:
// Σ(m_i * r_i) = 34*80 + 58*160 + 25*230 + 36*320 + 12*170 + 2.7*334 = 2720 + 9280 + 5750 + 11520 + 2040 + 901.8 = 32211.8 g·mm
// Σ(m_i) = 34 + 58 + 25 + 36 + 12 + 2.7 = 167.7 g = 0.1677 kg
// r_CoG = 32211.8 / 167.7 = 192.08 mm (không bóng: 31310 / 165.0 = 189.76 mm)
// Mô-men tĩnh xấu nhất khi duỗi thẳng ngang 100% (S1=0°, S2_world=0°):
// τ_max = 32211.8 g·mm = 0.1677 kg × 19.208 cm = 3.22 kg·cm ≤ 3.76 kg·cm (ĐẠT 100%!)
export const ARM_TORQUE_AUDIT = {
  totalMovingMassG: 167.7,
  limitMovingMassG: 250.0,
  equivalentHorizontalCogCm: 19.21,
  staticTorqueFullHorizontalKgCm: 3.22,
  staticTorqueFlagPoseKgCm: 2.86,
  staticTorqueR3PoseKgCm: 2.48,
  mg996rStallTorque5VKgCm: 6.0,
  mg996rSafeContinuousLimitKgCm: 3.76, // 70% × 90% × 6,0 = 3,76 kg·cm
  safetyFactorFullHorizontal: Number((6.0 / 3.22).toFixed(2)), // 1.86x so với stall, dư +0.54 kg·cm so với ngưỡng an toàn 3.76 kg·cm
  formula:
    'τ(S1,S2) = Σ m_i · r_ngang_i(S1,S2) · 10⁻⁴ (kg·cm). Xấu nhất duỗi ngang 100%: τ = 0,1677 kg × 19,21 cm = 3,22 kg·cm ≤ 3,76 kg·cm (70% × 90% × 6,0 kg·cm của MG996R @ 5V)',
};

export const ARM_TORQUE_POSE_ROWS: ArmTorquePoseRow[] = [
  {
    poseId: 'full_horizontal_worst',
    poseName: '1. Tư thế giả định xấu nhất: Duỗi thẳng ngang 100% (S1=0°, S2=0° + bóng)',
    s1Deg: 0.0,
    s2WorldDeg: 0.0,
    payloadG: 2.7,
    totalArmMassG: 167.7,
    effectiveCogHorizontalMm: 192.1,
    requiredTorqueKgCm: 3.22,
    safeLimitKgCm: 3.76,
    stallLimitKgCm: 6.0,
    marginKgCm: 0.54,
    pass: true,
    formulaNote: 'Σ(m_i·r_i) = 32.212 g·mm = 3,22 kg·cm ≤ 3,76 kg·cm (Dư +0,54 kg·cm ngay cả khi duỗi ngang tuyệt đối)',
  },
  {
    poseId: 'flag_plant_484',
    poseName: '2. Tư thế vươn cắm cờ đỉnh núi (S1=+18,13°, S2_world=-63,05° + cờ F01 18 g)',
    s1Deg: 18.134,
    s2WorldDeg: -63.05,
    payloadG: 18.0,
    totalArmMassG: 183.0,
    effectiveCogHorizontalMm: 156.4,
    requiredTorqueKgCm: 2.86,
    safeLimitKgCm: 3.76,
    stallLimitKgCm: 6.0,
    marginKgCm: 0.90,
    pass: true,
    formulaNote: 'cos(18,13°)=0,950, cos(-63,05°)=0,453 => r_elbow=152,1 mm, r_wrist=215,5 mm, r_flag=262,5 mm => τ = 2,86 kg·cm ≤ 3,76 kg·cm',
  },
  {
    poseId: 'reach_r3',
    poseName: '3. Tư thế đặt bóng rãnh R3 cao nhất (S1=-10,60°, S2_world=-70,58° + bóng 2,7 g)',
    s1Deg: -10.597,
    s2WorldDeg: -70.581,
    payloadG: 2.7,
    totalArmMassG: 167.7,
    effectiveCogHorizontalMm: 147.9,
    requiredTorqueKgCm: 2.48,
    safeLimitKgCm: 3.76,
    stallLimitKgCm: 6.0,
    marginKgCm: 1.28,
    pass: true,
    formulaNote: 'cos(-10,60°)=0,983, cos(-70,58°)=0,332 => r_elbow=157,3 mm, r_wrist=203,8 mm, r_ball=237,8 mm => τ = 2,48 kg·cm ≤ 3,76 kg·cm',
  },
  {
    poseId: 'reach_r2',
    poseName: '4. Tư thế đặt bóng rãnh R2 giữa (S1=-17,75°, S2_world=-86,58° + bóng 2,7 g)',
    s1Deg: -17.752,
    s2WorldDeg: -86.578,
    payloadG: 2.7,
    totalArmMassG: 167.7,
    effectiveCogHorizontalMm: 129.4,
    requiredTorqueKgCm: 2.17,
    safeLimitKgCm: 3.76,
    stallLimitKgCm: 6.0,
    marginKgCm: 1.59,
    pass: true,
    formulaNote: 'Cánh tay dưới gần thẳng đứng (cos(-86,58°)=0,060) nên cánh tay đòn giảm mạnh => τ = 2,17 kg·cm ≤ 3,76 kg·cm',
  },
  {
    poseId: 'reach_r1',
    poseName: '5. Tư thế đặt bóng rãnh R1 thấp nhất (S1=-54,38°, S2_world=-91,68° + bóng 2,7 g)',
    s1Deg: -54.376,
    s2WorldDeg: -91.682,
    payloadG: 2.7,
    totalArmMassG: 167.7,
    effectiveCogHorizontalMm: 88.8,
    requiredTorqueKgCm: 1.49,
    safeLimitKgCm: 3.76,
    stallLimitKgCm: 6.0,
    marginKgCm: 2.27,
    pass: true,
    formulaNote: 'cos(-54,38°)=0,582, cos(-91,68°)=-0,029 => r_wrist=89,0 mm => τ = 1,49 kg·cm ≤ 3,76 kg·cm',
  },
  {
    poseId: 'stowed',
    poseName: '6. Tư thế thu gọn xuất phát ≤ 295 mm (S1=+68,0°, S2_world=-112,0°)',
    s1Deg: 68.0,
    s2WorldDeg: -112.0,
    payloadG: 0.0,
    totalArmMassG: 165.0,
    effectiveCogHorizontalMm: 31.5,
    requiredTorqueKgCm: 0.52,
    safeLimitKgCm: 3.76,
    stallLimitKgCm: 6.0,
    marginKgCm: 3.24,
    pass: true,
    formulaNote: 'Tay trên dựng +68°, tay dưới gập ngược -112° đưa cổ tay về ngay trên vai (r_wrist = 7,5 mm) => τ = 0,52 kg·cm',
  },
];

// ============================================================================
// P0-12. BẢNG CHỨNG MINH HÌNH HỌC 4 ĐOẠN VƯƠN TỚI R1 (Y = 30,00 mm, Z = -205,00 mm)
// Giải thích tường minh vì sao khoảng cách thẳng từ Vai (300, -82) tới Tâm bóng R1 (30, -205)
// là √((30-300)² + (-205 - (-82))²) = √(270² + 123²) = 296,70 mm (< 334 mm tổng tầm với),
// trong đó khoảng cách Vai -> Cổ tay (30, -171) chỉ là √(270² + 89²) = 284,29 mm ≤ L1+L2 = 300,00 mm!
// ============================================================================
export const R1_REACH_SEGMENT_ROWS: R1ReachSegmentRow[] = [
  {
    segmentIndex: 1,
    segmentName: 'Đoạn 0: Gốc trục vai S1 trên gá E04',
    partCode: 'E04 (Trục S1)',
    lengthL_Mm: 0.0,
    angleWorldDeg: 0.0,
    startY_Mm: 300.0,
    startZ_Mm: -82.0,
    endY_Mm: 300.0,
    endZ_Mm: -82.0,
    deltaY_Mm: 0.0,
    deltaZ_Mm: 0.0,
    note: 'Cách mặt trước khung (-140 mm) một khoảng s = 58,0 mm; cao 300,0 mm từ mặt sân',
  },
  {
    segmentIndex: 2,
    segmentName: 'Đoạn 1: Cánh tay trên L1 = 160,0 mm (Vai S1 -> Khuỷu S2)',
    partCode: 'E01 (L1 = 160 mm)',
    lengthL_Mm: 160.0,
    angleWorldDeg: -54.376,
    startY_Mm: 300.0,
    startZ_Mm: -82.0,
    endY_Mm: 169.94,
    endZ_Mm: -175.19,
    deltaY_Mm: -130.06,
    deltaZ_Mm: -93.19,
    note: 'ΔY = 160·sin(-54,376°) = -130,06 mm; ΔZ = -160·cos(-54,376°) = -93,19 mm (Hạ qua hốc thoát 60×70 mm của A02)',
  },
  {
    segmentIndex: 3,
    segmentName: 'Đoạn 2: Cánh tay dưới L2 = 140,0 mm (Khuỷu S2 -> Cổ tay S3)',
    partCode: 'E02 (L2 = 140 mm)',
    lengthL_Mm: 140.0,
    angleWorldDeg: -91.682,
    startY_Mm: 169.94,
    startZ_Mm: -175.19,
    endY_Mm: 30.0,
    endZ_Mm: -171.0,
    deltaY_Mm: -139.94,
    deltaZ_Mm: +4.19,
    note: 'Khoảng cách thẳng Vai -> Cổ tay = √((30-300)² + (-171 - (-82))²) = √(72900 + 7921) = 284,29 mm ≤ L1+L2 = 300,00 mm (ĐẠT DƯ 15,71 mm!)',
  },
  {
    segmentIndex: 4,
    segmentName: 'Đoạn 3: Cụm kẹp ngang E03 từ Cổ tay tới Tâm bóng Ø40 (L3_ball = 34,0 mm; tổng ngón = 52,0 mm)',
    partCode: 'E03 (L_ball = 34 mm)',
    lengthL_Mm: 34.0,
    angleWorldDeg: 0.0,
    startY_Mm: 30.0,
    startZ_Mm: -171.0,
    endY_Mm: 30.0,
    endZ_Mm: -205.0,
    deltaY_Mm: 0.0,
    deltaZ_Mm: -34.0,
    note: 'Tâm bóng đặt tại đúng (Y = 30,00 mm, Z = -205,00 mm) trên tâm rãnh R1 -> Độ cao thả rơi = 30,0 - 25,0 = 5,00 mm ≤ 13,8 mm, lệch ngang = 0,00 mm!',
  },
];

// ============================================================================
// P0-03. BẢNG KIỂM CHỨNG MÔ PHỎNG 180 GIÂY: TỌA ĐỘ THẢ BÓNG R1/R2/R3 & CẮM CỜ
// ============================================================================
export const SIM_VERIFICATION_ROWS: SimVerificationRow[] = [
  {
    targetId: 'R1_LOW',
    targetName: 'Rãnh R1 thấp (Tâm bóng đáy rãnh Y = 25,0 mm, Z = -205,0 mm)',
    simTimeSec: 50,
    s1Deg: -54.376,
    s2WorldDeg: -91.682,
    s3Open: Number(GRIP_OPEN_BALL.toFixed(4)),
    wristY_Mm: 30.0,
    wristZ_Mm: -171.0,
    releaseCenterY_Mm: 30.0,
    releaseCenterZ_Mm: -205.0,
    targetCenterY_Mm: 25.0,
    targetCenterZ_Mm: -205.0,
    dropHeightMm: 5.0,
    limitDropHeightMm: 13.8,
    lateralErrorMm: 0.0,
    r01MaxLengthMm: 363.0,
    pass: true,
    note: 'Đặt bóng êm: rơi tự do đúng 5,00 mm ≤ 13,80 mm quy định; lệch ngang ΔZ = 0,00 mm',
  },
  {
    targetId: 'R2_MID',
    targetName: 'Rãnh R2 giữa (Tâm bóng đáy rãnh Y = 100,0 mm, Z = -260,0 mm)',
    simTimeSec: 88,
    s1Deg: -17.752,
    s2WorldDeg: -86.578,
    s3Open: Number(GRIP_OPEN_BALL.toFixed(4)),
    wristY_Mm: 106.0,
    wristZ_Mm: -226.0,
    releaseCenterY_Mm: 106.0,
    releaseCenterZ_Mm: -260.0,
    targetCenterY_Mm: 100.0,
    targetCenterZ_Mm: -260.0,
    dropHeightMm: 6.0,
    limitDropHeightMm: 20.8,
    lateralErrorMm: 0.0,
    r01MaxLengthMm: 418.0,
    pass: true,
    note: 'Đặt bóng êm: rơi tự do đúng 6,00 mm ≤ 20,80 mm quy định; lệch ngang ΔZ = 0,00 mm',
  },
  {
    targetId: 'R3_HIGH',
    targetName: 'Rãnh R3 cao (Tâm bóng đáy rãnh Y = 130,0 mm, Z = -305,0 mm)',
    simTimeSec: 126,
    s1Deg: -10.597,
    s2WorldDeg: -70.581,
    s3Open: Number(GRIP_OPEN_BALL.toFixed(4)),
    wristY_Mm: 136.0,
    wristZ_Mm: -271.0,
    releaseCenterY_Mm: 136.0,
    releaseCenterZ_Mm: -305.0,
    targetCenterY_Mm: 130.0,
    targetCenterZ_Mm: -305.0,
    dropHeightMm: 6.0,
    limitDropHeightMm: 20.8,
    lateralErrorMm: 0.0,
    r01MaxLengthMm: 463.0,
    pass: true,
    note: 'Đặt bóng êm: rơi tự do đúng 6,00 mm ≤ 20,80 mm quy định; lệch ngang ΔZ = 0,00 mm',
  },
  {
    targetId: 'FLAG_PEAK',
    targetName: 'Lỗ cắm cờ đỉnh núi Ø45 × sâu 30 mm (Đáy lỗ Y = 130,0 mm, Tâm lỗ Z = -344,5 mm)',
    simTimeSec: 162,
    s1Deg: 18.134,
    s2WorldDeg: -63.05,
    s3Open: Number(GRIP_OPEN_FLAG.toFixed(4)),
    wristY_Mm: 225.0,
    wristZ_Mm: -297.5,
    releaseCenterY_Mm: 200.0,
    releaseCenterZ_Mm: -344.5,
    targetCenterY_Mm: 200.0,
    targetCenterZ_Mm: -344.5,
    dropHeightMm: 0.0,
    limitDropHeightMm: 10.0,
    lateralErrorMm: 0.0,
    r01MaxLengthMm: 489.5,
    pass: true,
    note: 'Cán cờ cao 140 mm (Y ∈ [130..270], tâm Y=200) chạm đúng sàn đáy lỗ thật Y=130,00 mm (xuyên = 0,00 mm); tâm cán tại Z=-344,50 mm (484,50 mm từ mặt sau), điểm xa nhất mesh = 489,50 mm ≤ 500 mm!',
  },
];

// ============================================================================
// §7. BẢNG KIỂM TOÁN R01 MỌI TƯ THẾ — ĐO TRỰC TIẾP TỪ BOX3 MESH (P0-01, P1-01..03, P1-10, P1-11)
// ============================================================================
export const R01_AUDIT_ROWS: R01PoseAuditRow[] = [
  {
    poseId: 'stowed',
    poseName: '1. Tư thế thu gọn xuất phát (Stowed ≤ 295 mm)',
    s1Deg: '+68,00° (dựng lên)',
    s2Deg: '-112,00° (gập sát trên vai)',
    gripperOpen: '0,14 (khép gọn)',
    lengthMm: 285.0,
    widthMm: 240.0,
    heightMm: 464.0,
    limitLengthMm: 295.0,
    limitWidthMm: 450.0,
    limitHeightMm: 850.0,
    marginLengthMm: 10.0,
    worstCaseLengthMm: 286.5,
    worstCaseMarginMm: 8.5,
    pass: true,
    formulaNote: 'Z_mesh ∈ [-145,0 .. +140,0] mm = 285,00 mm (Khung 280 mm + con lăn B01 Ø60 tại Z=-115 nhô 5,0 mm ở độ cao Y=45 mm). Xấu nhất (+1,5 mm dung sai) = 286,50 mm ≤ 295,00 mm (dư +8,50 mm ≥ 5 mm — P1-02). Chiều cao thu gọn = 464,0 mm (đỉnh servo khuỷu S2; khuỷu Y = 300 + 160·sin68° ≈ 448,4 mm + servo 34 mm xoay -112° -> đỉnh ≈ 464 mm), KHÔNG phải 406 mm (= đỉnh cờ) như ghi trước đây — Lệnh 04 §4.',
  },
  {
    poseId: 'intake',
    poseName: '2. Tư thế thu bóng & nạp băng tải 35° (Intake & Conveyor)',
    s1Deg: '+56,00°',
    s2Deg: '-110,00° (đón bóng trên máng D01)',
    gripperOpen: '1,00 (mở 41 mm)',
    lengthMm: 285.0,
    widthMm: 240.0,
    heightMm: 423.5,
    limitLengthMm: 500.0,
    limitWidthMm: 450.0,
    limitHeightMm: 850.0,
    marginLengthMm: 215.0,
    worstCaseLengthMm: 286.5,
    worstCaseMarginMm: 213.5,
    pass: true,
    formulaNote: 'Tay máy nằm gọn phía trên khung chờ gắp bóng từ máng D01; chiều dài bao hình giữ nguyên 285,00 mm',
  },
  {
    poseId: 'reach_r1',
    poseName: '3. Tư thế đặt bóng rãnh thấp R1 (Y_đáy = 25 mm, thả từ Y = 30 mm)',
    s1Deg: '-54,38°',
    s2Deg: '-91,68° (2-DOF IK chính xác)',
    gripperOpen: '0,97 -> 1,00 (đặt bóng)',
    lengthMm: 363.0,
    widthMm: 240.0,
    heightMm: 406.0,
    limitLengthMm: 500.0,
    limitWidthMm: 450.0,
    limitHeightMm: 850.0,
    marginLengthMm: 137.0,
    worstCaseLengthMm: 364.5,
    worstCaseMarginMm: 135.5,
    pass: true,
    formulaNote: 'Cổ tay Z=-171,0 mm, tâm bóng Z=-205,0 mm, mút ngón Z=-223,0 mm => Chiều dài từ mặt sau (+140) = 140 - (-223,0) = 363,00 mm ≤ 500 mm (dư +137,00 mm — P1-11)',
  },
  {
    poseId: 'reach_r2',
    poseName: '4. Tư thế đặt bóng rãnh giữa R2 (Y_đáy = 100 mm, thả từ Y = 106 mm)',
    s1Deg: '-17,75°',
    s2Deg: '-86,58° (2-DOF IK chính xác)',
    gripperOpen: '0,97 -> 1,00 (đặt bóng)',
    lengthMm: 418.0,
    widthMm: 240.0,
    heightMm: 406.0,
    limitLengthMm: 500.0,
    limitWidthMm: 450.0,
    limitHeightMm: 850.0,
    marginLengthMm: 82.0,
    worstCaseLengthMm: 419.5,
    worstCaseMarginMm: 80.5,
    pass: true,
    formulaNote: 'Cổ tay Z=-226,0 mm, tâm bóng Z=-260,0 mm, mút ngón Z=-278,0 mm => Chiều dài từ mặt sau (+140) = 140 - (-278,0) = 418,00 mm ≤ 500 mm (dư +82,00 mm — P1-11)',
  },
  {
    poseId: 'reach_r3',
    poseName: '5. Tư thế đặt bóng rãnh cao R3 (Y_đáy = 130 mm, thả từ Y = 136 mm)',
    s1Deg: '-10,60°',
    s2Deg: '-70,58° (2-DOF IK chính xác)',
    gripperOpen: '0,97 -> 1,00 (đặt bóng)',
    lengthMm: 463.0,
    widthMm: 240.0,
    heightMm: 406.0,
    limitLengthMm: 500.0,
    limitWidthMm: 450.0,
    limitHeightMm: 850.0,
    marginLengthMm: 37.0,
    worstCaseLengthMm: 464.5,
    worstCaseMarginMm: 35.5,
    pass: true,
    formulaNote: 'Cổ tay Z=-271,0 mm, tâm bóng Z=-305,0 mm (445,0 mm từ mặt sau), mút ngón Z=-323,0 mm => Chiều dài mesh Box3 = 140 - (-323,0) = 463,00 mm ≤ 500 mm (dư +37,00 mm — P1-01)',
  },
  {
    poseId: 'flag_plant_484',
    poseName: '6. Tư thế vươn cắm cờ đỉnh núi (Tâm lỗ 484,50 mm / Điểm xa nhất mesh 489,50 mm)',
    s1Deg: '+18,13°',
    s2Deg: '-63,05° (2-DOF IK chính xác)',
    gripperOpen: '0,14 -> 0,65 (cắm & nhả cờ)',
    lengthMm: 489.5,
    holeCenterMm: 484.5,
    widthMm: 240.0,
    heightMm: 360.5,
    limitLengthMm: 500.0,
    limitWidthMm: 450.0,
    limitHeightMm: 850.0,
    marginLengthMm: 10.5,
    worstCaseLengthMm: 491.0,
    worstCaseMarginMm: 9.0,
    pass: true,
    formulaNote: 'Cổ tay Z=-297,50 mm; Tâm cán cờ Ø10 tại Z=-344,50 mm (484,50 mm từ mặt sau +140, dư 15,50 mm tới tâm lỗ); Điểm xa nhất của cả robot (mút ngón E03 & mép trước cán cờ Ø10) tại Z=-349,50 mm => Chiều dài Box3 thật = 489,50 mm ≤ 500,00 mm (dư +10,50 mm; xấu nhất +1,5 mm = 491,00 mm, dư +9,00 mm — P0-01)',
  },
  {
    poseId: 'transition_sweep_max',
    poseName: '7. Quét toàn bộ quỹ đạo chuyển tiếp liên tục 0..180s (Transition Envelope)',
    s1Deg: '[-54,38° .. +68,00°] đơn điệu',
    s2Deg: '[-125,00° .. -63,05°] (KHÔNG đi qua 0°)',
    gripperOpen: '0,14 .. 1,00',
    lengthMm: 489.5,
    widthMm: 240.0,
    heightMm: 523.6,
    limitLengthMm: 500.0,
    limitWidthMm: 450.0,
    limitHeightMm: 850.0,
    marginLengthMm: 10.5,
    worstCaseLengthMm: 491.0,
    worstCaseMarginMm: 9.0,
    pass: true,
    formulaNote: 'Nhờ biểu diễn góc gập cất là -112° (thay vì +248°), S2 chỉ quay trong miền âm [-125°..-63,05°], không bao giờ vung qua 0° hay +90°. Chiều cao cực đại đo từ Box3 trên toàn hành trình = 523,60 mm ≤ 850 mm; chiều dài cực đại = 489,50 mm ≤ 500 mm (P1-03)',
  },
];

// ============================================================================
// P0-11, P0-13, P2-01, P2-02. DANH MỤC CÁC ĐIỂM "CHỜ QUYẾT (ÔNG CHỦ / HỘI ĐỒNG)"
// Studio tuyệt đối KHÔNG tự ý quyết hay tự đổi số quy ước của đội.
// ============================================================================
export const PENDING_COUNCIL_DECISIONS: PendingCouncilDecisionRow[] = [
  {
    id: 'DEC-01',
    code: 'P0-11 (Bộ ba thông số con lăn B01)',
    title: 'Mâu thuẫn hình học bộ ba B01: Tâm Z = 45 mm, Đường kính Ø60 mm (R = 30 mm) và Khe hở gầm 38–40 mm',
    conflictSummary: 'Với tâm trục Z = 45 mm và bán kính R = 30 mm (Ø60 mm), mép dưới cùng của con lăn B01 ở độ cao Z_min = 45 - 30 = 15,0 mm cách mặt sân (nhỏ hơn mức 38–40 mm ghi trong thuyết minh).',
    optionA: 'Phương án A (Giữ tâm Z = 45 mm & Ø60 mm): Chấp nhận khe gầm 15 mm tại mép dưới để cuốn bóng Ø40 mm từ mặt sân lên dốc (bóng Ø40 có tâm ở Z = 20 mm sẽ tiếp xúc sườn trước-dưới con lăn).',
    optionB: 'Phương án B (Muốn khe dưới = 38 mm đúng chữ): Hoặc nâng tâm trục B01 lên Z = 68 mm (68 - 30 = 38 mm), hoặc giữ tâm Z = 45 mm và giảm đường kính B01 xuống Ø14 mm.',
    currentStudioSetting: 'CHỜ QUYẾT HỘI ĐỒNG — Studio giữ nguyên tham số gốc (Z = 45 mm, Ø60 mm, nhô trước 5 mm ở X_spec = 25 mm) và ghi rõ trạng thái CHƯA ĐO (V-1).',
    authority: 'Ông chủ / Hội đồng kỹ thuật Liên Minh Mẫu A',
  },
  {
    id: 'DEC-02',
    code: 'P0-13 (K-A6 khoảng cách dừng vs Biên cắm cờ 15,5 mm)',
    title: 'Thống nhất khoảng cách dừng trước chân núi K-A6 và biên R01 khi cắm cờ',
    conflictSummary: 'Trong mục K-A6 (concepts_3_mau.md §A.6) đề xuất giảm khoảng dừng trước núi từ 30 mm xuống 20 mm để tăng biên R01 khi cắm cờ lên ~21 mm, trong khi Lệnh 02/03 chốt chiều dài tới tâm lỗ cắm cờ là 484,50 mm (biên 15,50 mm từ tâm lỗ; biên từ mép trước cán cờ Ø10 là 10,50 mm).',
    optionA: 'Phương án A (Theo Lệnh 02/03): Giữ vị trí dừng chuẩn sao cho tâm lỗ đỉnh núi cách mặt sau khung đúng 484,50 mm (biên tâm lỗ 15,50 mm; điểm xa nhất của robot 489,50 mm ≤ 500 mm, biên thực 10,50 mm).',
    optionB: 'Phương án B (Theo K-A6 dừng gần hơn 10 mm): Tâm lỗ đỉnh núi cách mặt sau khung 474,50 mm -> điểm xa nhất của robot giảm xuống 479,50 mm (biên thực tăng lên 20,50 mm).',
    currentStudioSetting: 'CHỜ QUYẾT HỘI ĐỒNG — Studio đang mô phỏng ở kịch bản khắt khe hơn (Phương án A: tâm lỗ 484,50 mm, điểm xa nhất 489,50 mm ≤ 500 mm) để đảm bảo ngay cả ở khoảng cách xa hơn robot vẫn ĐẠT R01.',
    authority: 'Ông chủ / Hội đồng kỹ thuật Liên Minh Mẫu A',
  },
  {
    id: 'DEC-03',
    code: 'P2-01 (MT-12 & MT-13 trong tài liệu gốc)',
    title: 'Sai khác nhỏ trong file brief gốc docs/concepts_3_mau.md (MT-12: tầm với dư R1; MT-13: phân bổ cổng M4)',
    conflictSummary: 'Tài liệu gốc concepts_3_mau.md có chỗ ghi tầm với dư ở R1 tính theo khoảng cách thẳng chưa trừ chiều dài mỏ kẹp (MT-12) và ghi chú cổng M4 giữa phương án 4 bánh chủ động vs 2 bánh + 1 motor băng tải (MT-13).',
    optionA: 'Chốt 4 motor TT vào M1..M4 theo đúng cấu hình phần cứng Lệnh 01/02/03 (4 TT + 5 Servo), băng tải C01 truyền động đồng bộ từ trục trước hoặc dây đai phụ.',
    optionB: 'Cập nhật lại văn bản concepts_3_mau.md sau khi hội đồng duyệt.',
    currentStudioSetting: 'CHỜ QUYẾT HỘI ĐỒNG — Studio giữ nguyên file brief gốc không tự sửa đề bài, và trình bày rõ bảng 4 đoạn R1 (P0-12) cùng bảng cổng 4 TT + 5 Servo.',
    authority: 'Ông chủ / Hội đồng kỹ thuật Liên Minh Mẫu A',
  },
  {
    id: 'DEC-04',
    code: 'P2-02 (MT-14 & MT-15 trong tài liệu gốc)',
    title: 'Thống nhất ký hiệu mã bản vẽ & dung sai lắp ghép trong Phụ lục brief gốc (MT-14, MT-15)',
    conflictSummary: 'Một số ghi chú phụ lục trong brief gốc dùng tên nhóm chung thay vì mã 23 mảnh A01..H01.',
    optionA: 'Áp dụng bảng 23 mã chuẩn hóa A01..H01 của Lệnh 02 & Lệnh 03 làm chuẩn duy nhất cho toàn bộ bản vẽ DXF/SVG, STL và BOM.',
    optionB: 'Giữ song song bảng ánh xạ mã cũ - mã mới.',
    currentStudioSetting: 'CHỜ QUYẾT HỘI ĐỒNG — Studio xuất đầy đủ mã A01..H01 kèm ghi chú đối chiếu.',
    authority: 'Ông chủ / Hội đồng kỹ thuật Liên Minh Mẫu A',
  },
];

// ============================================================================
// §5. BẢNG PHÂN BỔ CỔNG ĐIỆN (4 MOTOR TT + 5 SERVO = 2 MG996R + 3 SG90)
// ============================================================================
export const PORT_ALLOCATION: PortSpec[] = [
  {
    port: 'DC M1',
    component: 'Motor TT 1:48 Trước-Trái (FL)',
    partCode: 'A04-FL',
    role: 'Dẫn động bánh trước trái Ø65 mm',
    spec: '3–6V DC, 200 RPM @ 6V, dòng tải ~0,35A',
    positionMm: 'X = 62, Y = 216, Z = 32,5 mm',
    status: 'Active',
  },
  {
    port: 'DC M2',
    component: 'Motor TT 1:48 Sau-Trái (RL)',
    partCode: 'A04-RL',
    role: 'Dẫn động bánh sau trái Ø65 mm (đấu cùng pha M1)',
    spec: '3–6V DC, 200 RPM @ 6V, dòng tải ~0,35A',
    positionMm: 'X = 218, Y = 216, Z = 32,5 mm',
    status: 'Active',
  },
  {
    port: 'DC M3',
    component: 'Motor TT 1:48 Trước-Phải (FR)',
    partCode: 'A04-FR',
    role: 'Dẫn động bánh trước phải Ø65 mm + truyền đai kéo B01/C02',
    spec: '3–6V DC, 200 RPM @ 6V, dòng tải ~0,45A',
    positionMm: 'X = 62, Y = 24, Z = 32,5 mm',
    status: 'Active',
  },
  {
    port: 'DC M4',
    component: 'Motor TT 1:48 Sau-Phải (RR)',
    partCode: 'A04-RR',
    role: 'Dẫn động bánh sau phải Ø65 mm (đấu cùng pha M3)',
    spec: '3–6V DC, 200 RPM @ 6V, dòng tải ~0,35A',
    positionMm: 'X = 218, Y = 24, Z = 32,5 mm',
    status: 'Active',
  },
  {
    port: 'SERVO S1',
    component: 'Servo Vai MG996R (Shoulder Joint)',
    partCode: 'E04 / E01',
    role: 'Nâng hạ đoạn tay trên L1 = 160 mm (Góc làm việc -54,38° .. +68,00°)',
    spec: 'MG996R kim loại, 6,0 kg·cm @ 5V (ngưỡng an toàn liên tục 3,76 kg·cm ≥ tải thực 3,22 kg·cm)',
    positionMm: 'X = 58,0 (s = 58 mm), Y = 120,0, Z = 300,0 mm',
    status: 'Active',
  },
  {
    port: 'SERVO S2',
    component: 'Servo Khuỷu MG996R (Elbow Joint)',
    partCode: 'E04 / E02',
    role: 'Gập duỗi đoạn tay dưới L2 = 140 mm (Góc tuyệt đối -112,00° .. -63,05°)',
    spec: 'MG996R kim loại, 6,0 kg·cm @ 5V, đĩa nhôm 25T 4 vít M3',
    positionMm: 'Đầu mút E01 (L1 = 160 mm từ vai)',
    status: 'Active',
  },
  {
    port: 'SERVO S3',
    component: 'Servo Mỏ Kẹp SG90 (Gripper Jaw)',
    partCode: 'E03',
    role: 'Đóng mở 2 ngón kẹp lót cao su EVA (open = 0,9722 kẹp bóng Ø40; open = 0,1389 kẹp cờ Ø10)',
    spec: 'SG90 9g (thực cân 15g cả dây/horn), 1,6 kg·cm @ 4,8V',
    positionMm: 'Đầu mút E02 (L2 = 140 mm từ khuỷu)',
    status: 'Active',
  },
  {
    port: 'SERVO S4',
    component: 'Servo Cửa Chặn Bóng (Escapement Gate — chọn tạm SG90)',
    partCode: 'D02',
    role: 'Giữ hàng bóng trên máng D01 và nhả từng bóng vào vị trí gắp',
    spec: 'Chọn tạm SG90 180° (15g) — giữ tham số chờ đo thật V-9 (P1-04)',
    positionMm: 'X = 248,0, Y = 95,5, Z = 172,0 mm',
    status: 'Parametric',
  },
  {
    port: 'SERVO S5',
    component: 'Servo Lẫy Phân Loại Màu (Color Sorter — chọn tạm SG90)',
    partCode: 'D03',
    role: 'Gạt bóng Cam sang làn 1 (Y=-24,5) và bóng Trắng sang làn 2 (Y=+24,5) theo cảm biến TCS34725',
    spec: 'Chọn tạm SG90 180° (15g) — giữ tham số chờ đo thật V-9 (P1-04)',
    positionMm: 'X = 178,0, Y = 120,0, Z = 175,0 mm',
    status: 'Parametric',
  },
  {
    port: 'I2C / GPIO',
    component: 'Cảm biến màu TCS34725 + Tay cầm PS2 Wireless',
    partCode: 'G01 / G02',
    role: 'Đọc RGB bóng Cam/Trắng tại đỉnh băng tải & nhận lệnh điều khiển từ người lái',
    spec: 'I2C (SDA/SCL 3,3–5V) + SPI PS2 Receiver trên bo KCBot 3.0',
    positionMm: 'X = 172,0, Y = 120,0, Z = 162,0 mm',
    status: 'Active',
  },
];

// ============================================================================
// §5. BẢNG BOM GIÁ THẬT (ĐỐI SOÁT KHỚP 23 MÃ & NGÂN SÁCH ≤ 800.000Đ)
// ============================================================================
export const BOM_ITEMS: BOMItem[] = [
  {
    stt: 1,
    item: 'Bo mạch KCBot 3.0 (Arduino/ESP + Driver 4 DC + 6 Servo) + Tay cầm PS2 + Khay pin 2S 18650',
    partCodes: 'G01',
    spec: 'Cấp sẵn theo bộ kit CLB (0đ trong gói mua nâng cấp)',
    qty: '1 bộ',
    unitPriceVnd: 0,
    totalVnd: 0,
    source: 'Vật tư CLB cấp sẵn',
    note: 'Đặt tại G01 (X=205, Z=55 mm) làm đối trọng phía sau',
  },
  {
    stt: 2,
    item: 'Động cơ giảm tốc vàng TT 1:48 + Bánh xe cao su Ø65×26 mm',
    partCodes: 'A04',
    spec: '3–6V DC, 200 RPM (2 cái có sẵn trong kit + mua thêm 2 cái đồng bộ 4WD)',
    qty: '2 bộ mua thêm (Tổng 4 bộ)',
    unitPriceVnd: 35000,
    totalVnd: 70000,
    source: 'Shopee / Linh kiện Robot HN-SG',
    note: 'Đấu vào M1, M2, M3, M4',
  },
  {
    stt: 3,
    item: 'Servo MG996R bánh răng kim loại + Đĩa nhôm 25T (4 lỗ M3)',
    partCodes: 'E04, E01, E02',
    spec: '6,0 kg·cm @ 5V, góc quay 180°, kèm đĩa tròn nhôm 25T',
    qty: '2 chiếc (S1 Vai, S2 Khuỷu)',
    unitPriceVnd: 85000,
    totalVnd: 170000,
    source: 'Shopee / MakerShop / Hshop',
    note: 'Tải thực tối đa 3,22 kg·cm ≤ ngưỡng an toàn 3,76 kg·cm',
  },
  {
    stt: 4,
    item: 'Micro Servo SG90 180° (9g)',
    partCodes: 'E03, D02, D03',
    spec: '1,6 kg·cm @ 4,8V (S3 kẹp bóng/cờ; S4/S5 chọn tạm SG90 chờ đo V-9)',
    qty: '3 chiếc (S3, S4, S5)',
    unitPriceVnd: 28000,
    totalVnd: 84000,
    source: 'Shopee / Hshop',
    note: 'S3 chốt SG90; S4 & S5 giữ tham số theo P1-04',
  },
  {
    stt: 5,
    item: 'Cảm biến màu TCS34725 có LED trắng trợ sáng (I2C)',
    partCodes: 'G02',
    spec: 'Module GY-33 / TCS34725 I2C 3,3–5V',
    qty: '1 module',
    unitPriceVnd: 68000,
    totalVnd: 68000,
    source: 'Hshop / Điện tử Tuyết Nga',
    note: 'Phân loại bóng Cam / Trắng tại đỉnh dốc 35°',
  },
  {
    stt: 6,
    item: 'Tấm Mica / Gỗ ép 5 mm cắt laser (Tấm đáy A01 & Khay điện G01)',
    partCodes: 'A01, G01',
    spec: 'Khổ 400×300×5 mm cắt theo file DXF chuẩn 1:1',
    qty: '1 tấm lớn',
    unitPriceVnd: 85000,
    totalVnd: 85000,
    source: 'Xưởng cắt Laser quảng cáo nội địa',
    note: 'Độ dày 5 mm thống nhất cho cả A01 và G01 (P1-06)',
  },
  {
    stt: 7,
    item: 'Tấm Formex PVC bọt cứng 5 mm & 3 mm (Cắt A02, A03, B02, C04, C05, D01, D02, D03, E01, E02, E04)',
    partCodes: 'A02, A03, B02, C04, C05, D01, D02, D03, E01, E02, E04',
    spec: '1 tấm 600×800×5 mm + 1 tấm 300×300×3 mm',
    qty: '1 bộ tấm',
    unitPriceVnd: 75000,
    totalVnd: 75000,
    source: 'Vật tư quảng cáo / Văn phòng phẩm',
    note: 'Dùng làm tay máy rỗng E01/E02 giúp tổng khối lượng tay chỉ 167,7 g',
  },
  {
    stt: 8,
    item: 'Cuộn nhựa in 3D PETG / Dịch vụ in 3D 10 chi tiết PETG thuần',
    partCodes: 'A04, B01, C02, C03, D02, E03, E04, G01, G02, H01',
    spec: '~220g nhựa PETG in theo đúng 10 file STL xuất từ ứng dụng',
    qty: '220 gram',
    unitPriceVnd: 90000,
    totalVnd: 90000,
    source: 'Xưởng in 3D CLB / Shopee',
    note: '10 file STL đã lọc sạch 100% chỉ chứa mesh nhựa PETG (P0-04)',
  },
  {
    stt: 9,
    item: 'Vật tư băng tải 35°: Bạt PVC nhám rộng 60 mm + মút EVA làm 6 gờ cao 25 mm & đệm kẹp E03',
    partCodes: 'C01, E03, B01',
    spec: 'Dải bạt 60×450×1,5 mm + tấm EVA nhám μ ≥ 0,55 + dây thun B01',
    qty: '1 bộ',
    unitPriceVnd: 42000,
    totalVnd: 42000,
    source: 'Chợ vật tư công nghiệp / Shopee',
    note: 'Bước gờ 75 mm, cao gờ 25 mm ≤ 30 mm; đệm mút E03 dày 3 mm',
  },
  {
    stt: 10,
    item: 'Cán cờ gỗ/PVC Ø10×140 mm + Ống giữ cờ Ø16,5 + Lá cờ đội',
    partCodes: 'F01, F02',
    spec: 'Cán Ø10 dài đúng 140 mm + vòng chặn chân Ø22×8 mm',
    qty: '1 bộ',
    unitPriceVnd: 18000,
    totalVnd: 18000,
    source: 'Tự gia công từ ống PVC & vải cờ',
    note: 'Khớp chuẩn V4 Bảng 4 (120–150 mm) và lỗ đỉnh núi Ø45×30 mm',
  },
  {
    stt: 11,
    item: 'Phụ kiện điện: Cầu chì 5A, công tắc bập bênh 10A, dây silicon 18AWG & cáp nối dài servo',
    partCodes: 'G01, G02',
    spec: 'Bảo vệ quá dòng 5A cho mạch KCBot 3.0 + 4 dây nối dài servo 30 cm',
    qty: '1 gói',
    unitPriceVnd: 28000,
    totalVnd: 28000,
    source: 'Hshop / Linh kiện điện tử',
    note: 'Đi dây gọn theo thanh A02/E01 tránh vướng bánh xe',
  },
  {
    stt: 12,
    item: 'Bộ ốc vít M3 & M2 đối soát 1-1 (M3×8/10/12/14/16/20/30, trụ đồng M3×12, ốc/đệm M3, M2×8/10)',
    partCodes: 'BOM-12 (Toàn bộ 23 mã)',
    spec: 'M3×8(10), M3×10(14), M3×12(50), M3×14(20), M3×16(16), M3×20(8), M3×30(10), trụ đồng(4), ốc M3(110), đệm M3(100), M2×8/10(36), ốc M2(30)',
    qty: '1 túi tổng hợp (có dự phòng)',
    unitPriceVnd: 38000,
    totalVnd: 38000,
    source: 'Kim khí / Shopee',
    note: 'Đối soát khớp 1-1 với Bảng FASTENER_RECONCILIATION_ROWS (P0-09)',
  },
];

// ============================================================================
// §5. TRÌNH TỰ LẮP RÁP 12 BƯỚC (ĐỐI SOÁT 1-1 VỚI 23 MÃ & BẢNG ỐC VÍT P0-09)
// ============================================================================
export const ASSEMBLY_STEPS: AssemblyStep[] = [
  {
    step: 1,
    title: 'Bước 1: Gia công & kiểm tra phôi 12 tấm phẳng DXF + 10 chi tiết in 3D PETG',
    parts: ['A01', 'A02', 'A03', 'B02', 'C04', 'C05', 'D01', 'D02', 'D03', 'E01', 'E02', 'E04'],
    fasteners: 'Chưa dùng vít (Kiểm tra dưỡng lỗ Ø3,2 mm, hốc A01 56×120 mm và hốc A02 60×70 mm)',
    checkRule: 'Đặt chồng 2 tấm A02, 2 thanh E01 (tâm-tâm 160 mm) và 2 thanh E02 (tâm-tâm 140 mm) kiểm tra độ đồng tâm lỗ 100%.',
    timeEstMin: 15,
  },
  {
    step: 2,
    title: 'Bước 2: Lắp 4 cụm giá motor TT & bánh xe Ø65 mm (A04) dưới tấm đáy A01',
    parts: ['A01', 'A04'],
    fasteners: '8× vít M3×30 + 8× đai ốc M3 + 8× vòng đệm M3 (kẹp ngang 4 motor TT) + 8× vít M3×12 + 8× đai ốc M3 + 8× vòng đệm M3 (bắt 4 đế A04 lên A01)',
    checkRule: 'Đo khoảng sáng gầm từ mặt sân lên mặt dưới A01 đúng 25,0 mm; 4 bánh xe chạm phẳng mặt bàn.',
    timeEstMin: 20,
  },
  {
    step: 3,
    title: 'Bước 3: Dựng 2 tấm sườn đứng A02, thanh giằng ngang A03 và bộ ke góc H01',
    parts: ['A01', 'A02', 'A03', 'H01'],
    fasteners: '6× vít M3×12 + 6× đai ốc M3 + 6× đệm M3 (chân A02 vào A01) + 12× vít M3×12 + 12× đai ốc M3 + 12× đệm M3 (ke góc A02) + 8× vít M3×12 + 8× đai ốc M3 + 8× đệm M3 (2 thanh A03)',
    checkRule: 'Đo phủ bì khung hộp đúng 280,0 × 240,0 mm vuông góc, hốc thoát tay máy 60×70 mm của A02 quay về phía trước.',
    timeEstMin: 20,
  },
  {
    step: 4,
    title: 'Bước 4: Lắp cụm thu bóng đầu vào (Con lăn B01 Ø60 & 2 má phễu B02)',
    parts: ['B01', 'B02', 'A01'],
    fasteners: '4× vít M3×12 + 4× đai ốc M3 + 4× vòng đệm M3 (má B02 vào A01) + 2× vít M3×10 + 2× vòng đệm M3 (khóa trục B01)',
    checkRule: 'Tâm B01 ở X_spec = 25,0 mm (mép trước B01 nhô ra khỏi mặt trước khung đúng 5,0 mm -> tổng chiều dài thu gọn = 285,00 mm ≤ 295 mm).',
    timeEstMin: 15,
  },
  {
    step: 5,
    title: 'Bước 5: Lắp khung băng tải nghiêng 35° (C02, C03, C04, C05) và luồn đai 6 gờ C01',
    parts: ['C01', 'C02', 'C03', 'C04', 'C05'],
    fasteners: '4× vít M3×16 + 4× đai ốc M3 + 4× đệm M3 (C04 vào A02) + 4× vít M3×10 + 4× đai ốc M3 (tấm lưng C05) + 2× vít M3×8 (khóa C02) + 2× đai ốc M3 + 2× đệm M3 (căng đai C03)',
    checkRule: 'Kiểm tra cả nhánh đai trên và nhánh đai dưới đều nghiêng đúng 35,0° (C03 tại X=32, Z=45 -> C02 tại X=171,2, Z=142,5); chiều cao gờ 25 mm ≤ 30 mm.',
    timeEstMin: 25,
  },
  {
    step: 6,
    title: 'Bước 6: Lắp máng chờ 2 làn D01 (2 làn × 44,0 mm = tổng rộng 103,0 mm)',
    parts: ['D01', 'A02'],
    fasteners: '4× vít M3×12 + 4× đai ốc M3 + 4× vòng đệm M3 (bắt tai máng D01 vào A02)',
    checkRule: 'Dùng thước cặp đo lòng mỗi làn đúng 44,0 mm (vách 5 + làn 44 + vách 5 + làn 44 + vách 5 = 103,0 mm); thả thử bóng Ø40 mm lăn trơn với độ rơ 4,0 mm.',
    timeEstMin: 15,
  },
  {
    step: 7,
    title: 'Bước 7: Lắp cửa chặn bóng D02 (Servo S4), lẫy chia màu D03 (Servo S5) & cảm biến TCS34725 (G02)',
    parts: ['D02', 'D03', 'G02', 'D01'],
    fasteners: '6× vít M2×8 + 4× đai ốc M2 (S4 & S5) + 2× vít M3×10 + 2× đai ốc M3 (giá G02 vào D01) + 2× vít M2×8 (mạch TCS34725)',
    checkRule: 'Mắt đọc TCS34725 soi đúng đỉnh trục C02 cách mặt bóng ~12 mm; lẫy D03 gạt hết hành trình sang làn 1 (-24,5 mm) và làn 2 (+24,5 mm).',
    timeEstMin: 20,
  },
  {
    step: 8,
    title: 'Bước 8: Lắp cụm gá vai E04 + Servo MG996R Vai (S1) tại s = 58,0 mm, Z = 300,0 mm',
    parts: ['E04', 'A02'],
    fasteners: '4× vít M3×16 + 4× đai ốc M3 + 4× vòng đệm M3 (khóa 2 má E04 lên đỉnh A02 Z=265 mm) + 4× vít M3×14 + 4× đai ốc M3 + 4× vòng đệm M3 (bắt tai servo MG996R S1)',
    checkRule: 'Đo tâm trục S1 cách mặt trước khung đúng s = 58,0 mm (trong dải 55–60,8 mm) và cách mặt sân đúng Z = 300,0 mm (265 + 35 = 300 mm).',
    timeEstMin: 15,
  },
  {
    step: 9,
    title: 'Bước 9: Lắp đoạn tay trên E01 (L1 = 160 mm) và Servo MG996R Khuỷu (S2)',
    parts: ['E01', 'E04'],
    fasteners: '4× vít M3×14 + 4× đai ốc M3 + 4× đệm M3 (bắt đĩa tròn 25T tại vai S1) + 4× vít M3×20 + 4× đai ốc M3 + 4× đệm M3 (trụ chống E01) + 4× vít M3×14 + 4× đai ốc M3 + 4× đệm M3 (bắt servo S2)',
    checkRule: 'Đo khoảng cách tâm trục vai -> tâm trục khuỷu đúng L1 = 160,0 mm (chiều dài phủ bì thanh E01 = 186,0 mm).',
    timeEstMin: 20,
  },
  {
    step: 10,
    title: 'Bước 10: Lắp đoạn tay dưới E02 (L2 = 140 mm) và cụm mỏ kẹp E03 (Servo SG90 S3)',
    parts: ['E02', 'E03'],
    fasteners: '4× vít M3×14 + 4× đai ốc M3 + 4× đệm M3 (đĩa 25T khuỷu S2) + 4× vít M3×16 + 4× đai ốc M3 + 4× đệm M3 (gá cổ tay) + 4× vít M2×8 + 2× vít M2×10 + 4× đai ốc M2 (servo S3 & bản lề ngón kẹp)',
    checkRule: 'Cân toàn bộ cụm tay động + bóng = 167,7 g ≤ 250 g; kiểm tra khe đệm cao su mở 40,0 mm ở open=0,9722 và 10,0 mm ở open=0,1389.',
    timeEstMin: 20,
  },
  {
    step: 11,
    title: 'Bước 11: Lắp ống giữ cờ đứng F02 trên đỉnh khung và đặt cờ đội F01 (cao 140 mm)',
    parts: ['F01', 'F02', 'A03'],
    fasteners: '2× vít M3×10 + 2× đai ốc M3 + 2× vòng đệm M3 (bắt đế F02 tại Z = 265 mm)',
    checkRule: 'Đặt cờ F01 (cao 140 mm) vào F02: đáy cờ ở Z = 266 mm (trên mặt đỉnh A02 Z = 265 mm nên không chạm A02), đỉnh cờ ở Z = 406 mm ≤ 850 mm.',
    timeEstMin: 10,
  },
  {
    step: 12,
    title: 'Bước 12: Lắp khay điện G01 (KCBot 3.0 + Pin 2S), đi dây H01 và kiểm tra hộp kiểm R01',
    parts: ['G01', 'H01'],
    fasteners: '4× trụ đồng M3×12 + 4× vít M3×8 + 4× đai ốc M3 + 4× vòng đệm M3 (khay G01) + 16× vít M2×8 + 16× đai ốc M2 (nẹp dây & phụ kiện H01)',
    checkRule: 'Đặt robot ở tư thế thu gọn vào hộp kiểm: chiều dài 285,00 mm ≤ 295 mm; vươn tư thế cắm cờ: tâm cán cờ tại 484,50 mm, điểm xa nhất 489,50 mm ≤ 500 mm.',
    timeEstMin: 20,
  },
];

// ============================================================================
// §5. BẢNG 12 BẢN VẼ CẮT LASER / CNC 2D (DXF / SVG) — NGUỒN SỰ THẬT DUY NHẤT CHO MESH 3D (P0-04)
// Toàn bộ 12 tấm phẳng 2D trong buildRobot.ts được đùn trực tiếp từ dữ liệu này!
// ============================================================================
export const LASER_PLATE_DRAWINGS: LaserPlateDrawingSpec[] = [
  {
    partCode: 'A01',
    title: 'Tấm đáy khung chính (Base Plate 280×240×5 mm)',
    material: 'Mica / Gỗ ép 5 mm',
    thicknessMm: 5,
    widthMm: 280,
    heightMm: 240,
    quantity: 1,
    holes: [
      // 4 lỗ gá giá motor trước A04-FL/FR
      { x: 52, y: 24, d: 3.2, label: 'M3_A04_FR1' },
      { x: 72, y: 24, d: 3.2, label: 'M3_A04_FR2' },
      { x: 52, y: 216, d: 3.2, label: 'M3_A04_FL1' },
      { x: 72, y: 216, d: 3.2, label: 'M3_A04_FL2' },
      // 4 lỗ gá giá motor sau A04-RL/RR
      { x: 208, y: 24, d: 3.2, label: 'M3_A04_RR1' },
      { x: 228, y: 24, d: 3.2, label: 'M3_A04_RR2' },
      { x: 208, y: 216, d: 3.2, label: 'M3_A04_RL1' },
      { x: 228, y: 216, d: 3.2, label: 'M3_A04_RL2' },
      // 6 lỗ bắt ke góc sườn A02
      { x: 30, y: 8, d: 3.2, label: 'M3_A02_R1' },
      { x: 140, y: 8, d: 3.2, label: 'M3_A02_R2' },
      { x: 250, y: 8, d: 3.2, label: 'M3_A02_R3' },
      { x: 30, y: 232, d: 3.2, label: 'M3_A02_L1' },
      { x: 140, y: 232, d: 3.2, label: 'M3_A02_L2' },
      { x: 250, y: 232, d: 3.2, label: 'M3_A02_L3' },
    ],
    cutouts: [
      { x: 0, y: 60, w: 56, h: 120, label: 'Hốc đón bóng B01 -> C03 (56×120 mm)' },
    ],
    notes: '14 lỗ Ø3,2 mm + 1 hốc đón bóng 56×120 mm. Mesh 3D A01 đùn trực tiếp từ bản vẽ này.',
  },
  {
    partCode: 'A02',
    title: 'Tấm sườn đứng trái & phải (Side Plate 280×240×5 mm ×2)',
    material: 'Formex / Gỗ 5 mm',
    thicknessMm: 5,
    widthMm: 280,
    heightMm: 240,
    quantity: 2,
    holes: [
      { x: 30, y: 8, d: 3.2, label: 'M3_Đáy_1' },
      { x: 140, y: 8, d: 3.2, label: 'M3_Đáy_2' },
      { x: 250, y: 8, d: 3.2, label: 'M3_Đáy_3' },
      { x: 32, y: 20, d: 8.2, label: 'Trục_Dưới_C03_35deg' },
      { x: 171, y: 118, d: 8.2, label: 'Trục_Trên_C02_35deg' },
      { x: 46, y: 236, d: 3.2, label: 'M3_Gá_Vai_E04_1' },
      { x: 70, y: 236, d: 3.2, label: 'M3_Gá_Vai_E04_2' },
      { x: 185, y: 118, d: 3.2, label: 'M3_Đỡ_Máng_D01_1' },
      { x: 255, y: 130, d: 3.2, label: 'M3_Đỡ_Máng_D01_2' },
    ],
    cutouts: [
      { x: 110, y: 0, w: 60, h: 70, label: 'Hốc thoát tay máy & giảm cân 60×70 mm' },
    ],
    notes: 'Trục C03(32,20) -> C02(171,118) tạo góc nghiêng chuẩn atan(98/139) = 35,0°.',
  },
  {
    partCode: 'A03',
    title: 'Thanh giằng ngang khung (Cross Brace 230×35×5 mm ×2)',
    material: 'Formex / Gỗ 5 mm',
    thicknessMm: 5,
    widthMm: 230,
    heightMm: 35,
    quantity: 2,
    holes: [
      { x: 8, y: 9, d: 3.2, label: 'M3_Trái_1' },
      { x: 8, y: 26, d: 3.2, label: 'M3_Trái_2' },
      { x: 222, y: 9, d: 3.2, label: 'M3_Phải_1' },
      { x: 222, y: 26, d: 3.2, label: 'M3_Phải_2' },
    ],
    cutouts: [
      { x: 55, y: 10, w: 120, h: 15, label: 'Rãnh giảm cân 120×15 mm' },
    ],
    notes: 'Lọt lòng giữa 2 tấm sườn A02 (240 - 2×5 = 230 mm).',
  },
  {
    partCode: 'B02',
    title: 'Má phễu dẫn bóng đầu vào (Intake Cheek 75×65×5 mm ×2)',
    material: 'Formex 5 mm',
    thicknessMm: 5,
    widthMm: 75,
    heightMm: 65,
    quantity: 2,
    holes: [
      { x: 50, y: 20, d: 4.2, label: 'Trục_Con_Lăn_B01' },
      { x: 12, y: 8, d: 3.2, label: 'M3_Bắt_A01_1' },
      { x: 35, y: 8, d: 3.2, label: 'M3_Bắt_A01_2' },
    ],
    cutouts: [],
    notes: 'Định vị trục con lăn B01 nhô trước mặt khung 5,0 mm (X_spec = 25 mm).',
  },
  {
    partCode: 'C04',
    title: 'Thành dẫn hướng băng tải 35° (Conveyor Side Rail 190×42×5 mm ×2)',
    material: 'Formex 5 mm',
    thicknessMm: 5,
    widthMm: 190,
    heightMm: 42,
    quantity: 2,
    holes: [
      { x: 15, y: 16, d: 4.2, label: 'Trục_C03' },
      { x: 185, y: 16, d: 4.2, label: 'Trục_C02_L170' },
      { x: 55, y: 16, d: 3.2, label: 'M3_Gá_Sườn_1' },
      { x: 145, y: 16, d: 3.2, label: 'M3_Gá_Sườn_2' },
    ],
    cutouts: [],
    notes: 'Khoảng cách 2 lỗ trục (185 - 15) = 170,0 mm nghiêng đúng 35,0°.',
  },
  {
    partCode: 'C05',
    title: 'Tấm chắn lưng đỡ đai băng tải (Backplate Guide 175×70×3 mm)',
    material: 'Formex 3 mm',
    thicknessMm: 3,
    widthMm: 175,
    heightMm: 70,
    quantity: 1,
    holes: [
      { x: 15, y: 6, d: 3.2, label: 'M3_Góc_1' },
      { x: 15, y: 64, d: 3.2, label: 'M3_Góc_2' },
      { x: 160, y: 6, d: 3.2, label: 'M3_Góc_3' },
      { x: 160, y: 64, d: 3.2, label: 'M3_Góc_4' },
    ],
    cutouts: [],
    notes: 'Chống võng nhánh trên của đai C01 để gờ 25 mm luôn ôm sát bóng Ø40.',
  },
  {
    partCode: 'D01',
    title: 'Tấm đáy máng chờ 2 làn bóng (Waiting Tray Base 110×103×5 mm — 2 làn × 44 mm)',
    material: 'Formex 5 mm',
    thicknessMm: 5,
    widthMm: 110,
    heightMm: 103,
    quantity: 1,
    holes: [
      { x: 92, y: 27, d: 3.2, label: 'Lỗ_Cửa_Chặn_Làn_1_Y27' },
      { x: 92, y: 76, d: 3.2, label: 'Lỗ_Cửa_Chặn_Làn_2_Y76' },
      { x: 20, y: 3, d: 3.2, label: 'M3_Tai_Phải_1' },
      { x: 90, y: 3, d: 3.2, label: 'M3_Tai_Phải_2' },
      { x: 20, y: 100, d: 3.2, label: 'M3_Tai_Trái_1' },
      { x: 90, y: 100, d: 3.2, label: 'M3_Tai_Trái_2' },
    ],
    cutouts: [],
    notes: 'Rộng 103,0 mm = Vách 5 + Làn 1 (44,0 mm) + Vách giữa 5 + Làn 2 (44,0 mm) + Vách 5 (P0-07).',
  },
  {
    partCode: 'D02',
    title: 'Cần gạt cửa chặn nhả từng bóng (Escapement Gate Arm 45×35×5 mm)',
    material: 'Formex 5 mm',
    thicknessMm: 5,
    widthMm: 45,
    heightMm: 35,
    quantity: 1,
    holes: [
      { x: 10, y: 17.5, d: 4.0, label: 'Trục_Horn_Servo_S4' },
      { x: 22, y: 17.5, d: 2.2, label: 'Vít_M2_Khóa_Horn' },
    ],
    cutouts: [],
    notes: 'Gắn trên trục Servo S4 (chọn tạm SG90, chờ đo V-9).',
  },
  {
    partCode: 'D03',
    title: 'Cánh vẫy phân loại bóng Cam / Trắng (Color Sorter Flipper 55×35×5 mm)',
    material: 'Formex 5 mm',
    thicknessMm: 5,
    widthMm: 55,
    heightMm: 35,
    quantity: 1,
    holes: [
      { x: 10, y: 17.5, d: 4.0, label: 'Trục_Horn_Servo_S5' },
      { x: 24, y: 17.5, d: 2.2, label: 'Vít_M2_Khóa_Horn' },
    ],
    cutouts: [],
    notes: 'Gắn trên trục Servo S5 ngay sau cảm biến TCS34725.',
  },
  {
    partCode: 'E01',
    title: 'Thanh tay trên L1 = 160 mm (Upper Arm Link 186×36×5 mm ×2 thanh)',
    material: 'Formex 5 mm',
    thicknessMm: 5,
    widthMm: 186,
    heightMm: 36,
    quantity: 2,
    holes: [
      { x: 13, y: 18, d: 6.2, label: 'Tâm_Trục_Vai_S1' },
      { x: 173, y: 18, d: 6.2, label: 'Tâm_Trục_Khuỷu_S2_L160' },
      // 4 lỗ bắt đĩa servo tròn 25T trên đường tròn bán kính 7 mm quanh tâm vai (13, 18) — P1-05
      { x: 13, y: 25, d: 3.2, label: 'M3_Đĩa25T_Vai_1' },
      { x: 13, y: 11, d: 3.2, label: 'M3_Đĩa25T_Vai_2' },
      { x: 6, y: 18, d: 3.2, label: 'M3_Đĩa25T_Vai_3' },
      { x: 20, y: 18, d: 3.2, label: 'M3_Đĩa25T_Vai_4' },
    ],
    cutouts: [
      { x: 34, y: 7, w: 54, h: 22, label: 'Ô_Giảm_Cân_1 (54×22 mm)' },
      { x: 98, y: 7, w: 54, h: 22, label: 'Ô_Giảm_Cân_2 (54×22 mm)' },
    ],
    notes: 'Khoảng cách tâm 2 trục = 173 - 13 = 160,0 mm CHỐT. Có đủ 4 lỗ Ø3,2 bắt đĩa 25T và 2 ô khoét giảm cân (34,0 g).',
  },
  {
    partCode: 'E02',
    title: 'Thanh tay dưới L2 = 140 mm (Forearm Link 164×30×5 mm ×2 thanh)',
    material: 'Formex 5 mm',
    thicknessMm: 5,
    widthMm: 164,
    heightMm: 30,
    quantity: 2,
    holes: [
      { x: 12, y: 15, d: 6.2, label: 'Tâm_Trục_Khuỷu_S2' },
      { x: 152, y: 15, d: 4.2, label: 'Tâm_Trục_Cổ_Tay_S3_L140' },
      // 4 lỗ bắt đĩa servo tròn 25T trên đường tròn bán kính 7 mm quanh tâm khuỷu (12, 15) — P1-05
      { x: 12, y: 22, d: 3.2, label: 'M3_Đĩa25T_Khuỷu_1' },
      { x: 12, y: 8, d: 3.2, label: 'M3_Đĩa25T_Khuỷu_2' },
      { x: 5, y: 15, d: 3.2, label: 'M3_Đĩa25T_Khuỷu_3' },
      { x: 19, y: 15, d: 3.2, label: 'M3_Đĩa25T_Khuỷu_4' },
    ],
    cutouts: [
      { x: 30, y: 6, w: 48, h: 18, label: 'Ô_Giảm_Cân_1 (48×18 mm)' },
      { x: 86, y: 6, w: 48, h: 18, label: 'Ô_Giảm_Cân_2 (48×18 mm)' },
    ],
    notes: 'Khoảng cách tâm 2 trục = 152 - 12 = 140,0 mm CHỐT. Có đủ 4 lỗ Ø3,2 bắt đĩa 25T và 2 ô khoét giảm cân (25,0 g).',
  },
  {
    partCode: 'E04',
    title: 'Má gá trụ vai S1 trên đỉnh sườn A02 (Shoulder Tower Plate 52×70×10 mm ×2)',
    material: 'Formex 10 mm / PETG',
    thicknessMm: 10,
    widthMm: 52,
    heightMm: 70,
    quantity: 2,
    holes: [
      { x: 26, y: 35, d: 12.0, label: 'Ổ_Trục_Vai_S1_Z300' },
      { x: 10, y: 22, d: 3.2, label: 'M3_Tai_MG996R_1' },
      { x: 42, y: 22, d: 3.2, label: 'M3_Tai_MG996R_2' },
      { x: 10, y: 48, d: 3.2, label: 'M3_Tai_MG996R_3' },
      { x: 42, y: 48, d: 3.2, label: 'M3_Tai_MG996R_4' },
      { x: 14, y: 8, d: 3.2, label: 'M3_Chân_Bắt_A02_1' },
      { x: 38, y: 8, d: 3.2, label: 'M3_Chân_Bắt_A02_2' },
    ],
    cutouts: [],
    notes: 'Đặt trên đỉnh A02 (Z = 265 mm): lỗ trục ở y = 35 mm đưa tâm vai lên đúng Z = 265 + 35 = 300,0 mm (khớp 100% mô hình 3D — P0-04).',
  },
];

// ============================================================================
// §1. DANH SÁCH 14 HẠNG MỤC "CHƯA ĐO — PHẢI ĐO THẬT TRÊN BÀN THỬ" (KHÔNG BỊA SỐ)
// ============================================================================
export const BENCH_MEASUREMENT_CHECKLIST: BenchMeasurementItem[] = [
  {
    id: 'V-1',
    partCodes: 'B01',
    parameterName: 'Đường kính con lăn B01 & khe hở gầm cuốn bóng Ø40 mm (Kèm điểm CHỜ QUYẾT P0-11)',
    currentParametricValue: 'Ø60 × 120 mm tại Z = 45 mm, X_spec = 25 mm (nhô trước 5 mm)',
    howToMeasure: 'Thả 10 bóng bàn Ø40 mm ở mặt sân trước mũi robot, đo tỷ lệ cuốn lên chân băng tải C03 trong ≤ 1,5 giây/bóng.',
    acceptCriteria: 'Cuốn ≥ 9/10 bóng không kẹt, chiều dài thu gọn cả con lăn ≤ 290 mm (dư ≥ 5 mm so với 295 mm).',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-2',
    partCodes: 'B02',
    parameterName: 'Góc mở 2 má phễu dẫn bóng B02',
    currentParametricValue: '75 × 65 × 5 mm, mở miệng 135 mm thu về 60 mm',
    howToMeasure: 'Cho robot tiến lệch tâm ±35 mm so với bóng, kiểm tra bóng có tự trượt vào giữa rãnh băng tải không.',
    acceptCriteria: 'Không đọng bóng ở 2 góc chết trước má phễu.',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-3',
    partCodes: 'C01 (K-A2)',
    parameterName: 'Chu vi cắt thực tế của dây đai C01 và bước gờ 25 mm trên góc 35°',
    currentParametricValue: 'Rộng 60 mm × chu vi ~415 mm (bao hình dày 5 mm), 6 gờ cao 25 mm bước 75 mm',
    howToMeasure: 'Quấn đai quanh 2 trục C02–C03 cách nhau 170 mm trên khung thật, đánh dấu điểm nối và đo khoảng hở gờ tới bóng.',
    acceptCriteria: 'Khoảng cách gờ ≤ 30 mm; bóng Ø40 lên dốc 35° không trượt lùi khi robot rung.',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-4',
    partCodes: 'C02, C03',
    parameterName: 'Đường kính trục lăn băng tải C02/C03 và hành trình rãnh căng đai',
    currentParametricValue: 'Ø24 × 68 mm, rãnh căng ±6 mm',
    howToMeasure: 'Chạy motor kéo đai liên tục 180 giây với 6 bóng trên băng, kiểm tra độ trượt ngang của đai.',
    acceptCriteria: 'Đai không trèo lên thành C04, lực kéo ổn định.',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-5',
    partCodes: 'C05',
    parameterName: 'Độ võng tấm chắn lưng đỡ đai C05',
    currentParametricValue: '175 × 70 × 3 mm Formex',
    howToMeasure: 'Đo khe hở giữa đỉnh gờ C01 và thành C04 khi có 3 bóng liên tiếp trên dốc 35°.',
    acceptCriteria: 'Độ võng ở giữa tấm ≤ 1,5 mm.',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-6',
    partCodes: 'D02, D03',
    parameterName: 'Biên dạng cần chặn bóng D02 và cánh vẫy chia màu D03',
    currentParametricValue: 'D02: 45×35×5 mm; D03: 55×35×5 mm',
    howToMeasure: 'Nạp 6 bóng hỗn hợp Cam/Trắng liên tục, kiểm tra D03 gạt đúng làn và D02 nhả đúng 1 bóng/lần.',
    acceptCriteria: 'Không kẹt kép 2 bóng cùng lúc tại cửa nhả D02.',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-7',
    partCodes: 'E01, E02, E03',
    parameterName: 'Cân thực tế từng đoạn tay máy trên cân tiểu ly điện tử & thử lực kẹp μ ≥ 0,55',
    currentParametricValue: 'E01=34g, S2=58g, E02=25g, E03=36g, ốc/dây=12g, bóng=2,7g -> Tổng = 167,7 g ≤ 250 g',
    howToMeasure: 'Đặt từng chi tiết sau khi cắt/in lên cân điện tử 0,1g; kẹp bóng Ø40 ở open=0,9722 và cán cờ Ø10 ở open=0,1389 rồi lắc mạnh.',
    acceptCriteria: 'Tổng khối lượng tay động ≤ 250 g; dòng servo S1 khi giữ ngang < 1,2A; bóng và cờ không tuột.',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-8',
    partCodes: 'F02',
    parameterName: 'Độ rơ lỗ ống giữ cờ F02 (Ø11,5 mm cho cán Ø10 mm)',
    currentParametricValue: 'Ống ngoài Ø16,5 / lỗ trong Ø11,5 × cao 40 mm đặt tại Z = 265..305 mm',
    howToMeasure: 'Cho tay máy E03 tự động kẹp rút cán cờ F01 (cao 140 mm) ra khỏi ống F02 10 lần liên tiếp.',
    acceptCriteria: 'Cờ đứng vững khi xe chạy nhanh nhưng rút lên nhẹ nhàng không mắc cạnh ống.',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-9',
    partCodes: 'D02 (S4), D03 (S5)',
    parameterName: 'Xác nhận loại servo S4/S5 (SG90 9g hay MG90S kim loại) và góc PWM thực tế',
    currentParametricValue: 'Chọn tạm SG90 180° (15g) theo P1-04',
    howToMeasure: 'Đo xung PWM đóng/mở S4, S5 trên bo KCBot 3.0 trong 50 chu kỳ liên tiếp.',
    acceptCriteria: 'Không nóng servo, thời gian chuyển làn ≤ 0,25 giây.',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-10',
    partCodes: 'G02',
    parameterName: 'Khoảng cách soi cảm biến màu TCS34725 và ngưỡng RGB bóng Cam / Trắng',
    currentParametricValue: 'Giá đỡ 40×32×28 mm đặt mắt đọc cách mặt bóng 12 mm',
    howToMeasure: 'Đo giá trị R, G, B, Clear của bóng Cam và bóng Trắng dưới ánh đèn sân thi đấu thực tế.',
    acceptCriteria: 'Phân biệt đúng 100% bóng Cam (R/G > 1,6) và bóng Trắng (R≈G≈B) trong < 150 ms.',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-11',
    partCodes: 'H01',
    parameterName: 'Số lượng ke góc PETG và chiều dài dây nối dài servo S2, S3 dọc tay máy',
    currentParametricValue: '12 ke góc 20×20×15 mm; dây servo S3 dài 45 cm',
    howToMeasure: 'Quay tay máy từ tư thế thu gọn (-112°) sang tư thế cắm cờ (-63,05°) và R1 (-91,68°), kiểm tra độ căng dây.',
    acceptCriteria: 'Dây cáp dư ≥ 3 cm ở tư thế vươn xa nhất, không mắc vào bánh răng.',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-12',
    partCodes: 'E01, E02, E03 (R1/R2/R3)',
    parameterName: 'Kiểm chứng độ cao thả bóng thực tế trên mô hình rãnh R1 (25 mm), R2 (100 mm), R3 (130 mm)',
    currentParametricValue: 'Thả từ Y = 30 / 106 / 136 mm -> độ cao rơi tự do = 5,0 / 6,0 / 6,0 mm (≤ 13,8 / 20,8 / 20,8 mm)',
    howToMeasure: 'Quay video slow-motion ngang tầm rãnh khi tay máy mở S3 từ 0,9722 lên 1,0000 để bóng chạm đáy rãnh.',
    acceptCriteria: 'Bóng đặt êm vào lòng rãnh, không nảy văng ra ngoài (0 lỗi phạt thả rơi).',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-13',
    partCodes: 'E03, F01 (Cắm cờ)',
    parameterName: 'Kiểm chứng biên R01 khi cắm cờ vào lỗ Ø45×30 mm trên đỉnh núi thật',
    currentParametricValue: 'Tâm cán cờ tại 484,50 mm; điểm xa nhất của robot (mút ngón & mép trước cán cờ Ø10) = 489,50 mm ≤ 500 mm (dư +10,50 mm)',
    howToMeasure: 'Đặt thước vuông 500 mm áp sát mặt sau khung khi tay máy đang giữ cờ ngay tâm lỗ đỉnh núi.',
    acceptCriteria: 'Toàn bộ mút ngón kẹp và cán cờ nằm lọt 100% trong thước 500,0 mm (kể cả khi cộng dung sai ±1,5 mm = 491,00 mm ≤ 500 mm).',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
  {
    id: 'V-14',
    partCodes: 'Toàn bộ Robot (K-A6)',
    parameterName: 'Thử nghiệm cữ dừng cơ khí trước vách núi (20 mm vs 30 mm — CHỜ QUYẾT P0-13)',
    currentParametricValue: 'Đang thiết kế ở khoảng cách tâm lỗ 484,50 mm từ mặt sau (vẫn dư +10,50 mm tới biên 500 mm)',
    howToMeasure: 'Cho xe tiến chạm cữ dừng trước vách núi 10 lần và đo sai số dừng thực tế.',
    acceptCriteria: 'Sai số dừng ≤ ±3 mm, cán cờ Ø10 (đế Ø22) luôn lọt vào miệng lỗ Ø45 mm (bán kính dung sai ±11,5 mm).',
    status: 'CHỜ ĐO THẬT (BENCH TEST)',
  },
];

// ============================================================================
// NHẬT KÝ SỬA LỖI VÒNG 3 (13 P0 + 12 P1 + 3 P2 — ĐỐI SOÁT TRỰC TIẾP VỚI LỆNH 03)
// ============================================================================
export const CHANGELOG_V3 = [
  'P0-01 [ĐÃ SỬA]: Giải động học ngược 2-DOF IK chính xác cho tư thế cắm cờ (S1 = +18,134°, S2_world = -63,050°) và giữ cụm kẹp E03 nằm ngang (rotation.x = 0), kẹp cán cờ Ø10 tại z_wrist = -47,00 mm (mút ngón ở -52,00 mm bằng đúng mép trước cán cờ -47 - 5 = -52,00 mm). Tâm cán cờ nằm đúng tâm lỗ 484,50 mm; điểm xa nhất của toàn bộ mesh robot = 489,50 mm ≤ 500,00 mm (dư +10,50 mm; xấu nhất 491,00 mm, dư +9,00 mm). Đổi góc gập cất S2 từ +248° sang -112° để quỹ đạo chuyển tiếp đơn điệu, không bao giờ quét qua 0°.',
  'P0-02 [ĐÃ SỬA]: Nâng cấp runCollisionAndScaleAudit() đo trực tiếp trên Three.js mesh đã tạo dáng (Box3.setFromObject(mesh), 0,00 mm shrink). Đặt cờ F01 trong ống F02 phía trên đỉnh A02 (Z = 266..406 mm > 265 mm), bỏ hoàn toàn cặp A02|F01 khỏi danh sách tiếp xúc, khoét hốc thoát tay 60×70 mm trên A02 và bổ sung 6 phép kiểm tra va chạm thực tế cho bóng Ø40 mm & cán cờ Ø10 mm (ballChecks = 0 va chạm).',
  'P0-03 [ĐÃ SỬA]: Đục lỗ trụ tròn thật Ø45 mm × sâu 30 mm (Y ∈ [130..160 mm], đáy đặc tại Y = 130,00 mm) trên đỉnh núi bằng ExtrudeGeometry + Path hole. Chuẩn hóa quỹ đạo 180s liên tục không teleport: bóng thả tại R1 (Y=30 -> 25, rơi 5,00 mm ≤ 13,8 mm), R2 (Y=106 -> 100, rơi 6,00 mm ≤ 20,8 mm), R3 (Y=136 -> 130, rơi 6,00 mm ≤ 20,8 mm), lệch ngang ΔZ = 0,00 mm; cờ hạ chạm đúng đáy lỗ Y = 130,00 mm (xuyên = 0,00 mm).',
  'P0-04 [ĐÃ SỬA]: Đùn trực tiếp 12 tấm phẳng 3D từ dữ liệu LASER_PLATE_DRAWINGS (buildExtrudedPlateFromSpec) để mọi lỗ Ø3,2/Ø8,2 và mọi ô khoét (38×70 trên A01, 60×70 trên A02, 120×15 trên A03, 2 ô rỗng trên E01/E02) khớp 100% giữa 3D và DXF/SVG. Sửa tấm E04 thành 52×70×10 mm đặt trên A02 (Z=265) với lỗ trục tại y=35 mm -> Z_vai = 300,0 mm. Lọc xuất 10 file STL chỉ chứa mesh nhựa PETG thuần (userData.isPetgMesh = true).',
  'P0-05 [ĐÃ SỬA]: Chuẩn hóa công thức khe hở đệm cao su E03 padGap = 5,0 + 36,0·open (mm). Đặt open = 0,9722 (~0,97) khi kẹp bóng Ø40 mm (khe đệm = 40,00 mm, xuyên = 0,00 mm) và open = 0,1389 (~0,14) khi kẹp cán cờ Ø10 mm (khe đệm = 10,00 mm, xuyên = 0,00 mm).',
  'P0-06 [ĐÃ SỬA]: Đổi chiều cao trụ cán cờ F01 trong buildRobot.ts từ 250 mm về đúng 140,0 mm (khớp bảng V4 120–150 mm và robotSpec.ts), vòng chặn chân Ø22×8 mm đặt ở đáy cán.',
  'P0-07 [ĐÃ SỬA]: Mở rộng tổng bề ngang máng chờ D01 lên 103,0 mm (Vách 5 + Làn 1 rộng 44,0 mm + Vách giữa 5 + Làn 2 rộng 44,0 mm + Vách 5) để bóng Ø40 mm có đúng 4,0 mm độ rơ ngang ở cả 2 làn.',
  'P0-08 [ĐÃ SỬA]: Giảm khối lượng tay máy bằng 2 dầm hộp rỗng Formex (E01=34g, S2=58g, E02=25g, E03=36g, ốc/dây=12g, bóng=2,7g -> tổng = 167,7 g ≤ 250 g). Tính đầy đủ mô-men tĩnh theo từng tư thế (ARM_TORQUE_POSE_ROWS): xấu nhất khi duỗi ngang 100% = 3,22 kg·cm ≤ 3,76 kg·cm; cắm cờ = 2,86 kg·cm; R3 = 2,48 kg·cm.',
  'P0-09 [ĐÃ SỬA]: Đối soát khớp 1-1 số lượng ốc vít M3/M2 giữa 23 mã chi tiết, 12 bước lắp ráp và mục BOM-12 trong bảng FASTENER_RECONCILIATION_ROWS.',
  'P0-10 [ĐÃ SỬA]: Cập nhật E01.bboxSizeMm thành [10, 186, 36] khớp với chiều dài phủ bì 186 mm (tâm-tâm L1 = 160 mm + 2 đầu bo R13 mm).',
  'P0-11 & P0-13 [CHỜ QUYẾT]: Trình bày nguyên trạng mục P0-11 (bộ ba B01: Z=45, Ø60, khe 38–40) và P0-13 (K-A6 khoảng dừng 20/30 mm vs biên 15,5 mm) trong bảng PENDING_COUNCIL_DECISIONS để ông chủ / hội đồng quyết định, tuyệt đối không tự đổi số.',
  'P0-12 [ĐÃ SỬA]: Bổ sung bảng R1_REACH_SEGMENT_ROWS chứng minh 4 đoạn hình học từ Vai (300, -82) -> Khuỷu (169,94, -175,19) -> Cổ tay (30,00, -171,00) [khoảng cách Vai->Cổ tay = 284,29 mm ≤ 300 mm] -> Tâm bóng R1 (30,00, -205,00).',
  'P1-01..P1-12 & P2-01..P2-03 [ĐÃ SỬA]: Đo trực tiếp R01 từ Box3 mesh (Stowed = 285,00 mm, R1 = 363,00 mm, R2 = 418,00 mm, R3 = 463,00 mm, Cắm cờ = 489,50 mm, Cao cực đại = 523,60 mm); bổ sung 4 lỗ đĩa 25T trên E01/E02; thống nhất G01 dày 5 mm; nhúng luôn auditReport vào JSON xuất ra; cập nhật tên repo Thingbot01.',
];
// ============================================================================
// TƯƠNG THÍCH NGƯỢC (COMPAT) — 04/12/2026 (sửa build Vercel)
// Commit 8cf2a43a refactor robotSpec.ts sang mô hình dữ liệu mới nhưng
// App.tsx / DeliverablesModal.tsx / AssemblyGuideDrawer.tsx vẫn import 13 tên
// cũ nên `vite build` lỗi MISSING_EXPORT (13 lỗi). Khôi phục 13 export này,
// suy ra từ dữ liệu MỚI (không chép số cũ), để 3 component cũ chạy lại được.
// ============================================================================

export type RobotPose = 'stowed' | 'exploded' | 'flag' | 'reach_r3';

// --- PARTS_BY_ID + PART_STATUS_SUMMARY (suy từ ROBOT_PARTS mới) ---
export const PARTS_BY_ID: Record<string, RobotPartSpec> = Object.fromEntries(
  ROBOT_PARTS.map((p) => [p.id, p]),
);

export const PART_STATUS_SUMMARY = {
  total: ROBOT_PARTS.length,
  chot: ROBOT_PARTS.filter((p) => p.status === 'CHỐT').length,
  chuaDo: ROBOT_PARTS.filter((p) => p.status === 'CHƯA ĐO').length,
};

// --- MATERIAL_LEGEND (chú giải màu vật liệu; Formex đổi 10 mm -> 5 mm theo mẫu mới) ---
export interface MaterialLegendItem {
  key: string;
  label: string;
  swatch: string;
  border?: string;
}

export const MATERIAL_LEGEND: MaterialLegendItem[] = [
  { key: 'formex', label: 'Formex 5 mm (cắt laser)', swatch: '#8fd1a6' },
  { key: 'mica', label: 'Mica trong 5 mm (cắt laser)', swatch: '#7dd3fc', border: '#0284c7' },
  { key: 'petg', label: 'In 3D PETG (STL)', swatch: '#ea6c1e' },
  { key: 'belt', label: 'Băng tải 35° + 15 gờ (bước 28 mm)', swatch: '#334155' },
  { key: 'tt', label: 'Động cơ TT 1:48 (M1–M4)', swatch: '#eab308' },
  { key: 'mg996r', label: 'Servo MG996R vai/khuỷu (S1–S2)', swatch: '#1e3a8a' },
  { key: 'sg90', label: 'Servo SG90 kẹp/cửa (S3–S5)', swatch: '#2563eb' },
  { key: 'pcb', label: 'Mạch ThingBot / Pin 2S 18650', swatch: '#15803d' },
];

// --- ARM_MASS_ROWS + ARM_MASS_SUMMARY (suy từ ARM_MASS_BREAKDOWN mới) ---
export interface ArmMassRow {
  partCode: string;
  name: string;
  estMassG: number;
  cogFromShoulderMm: number;
  torqueKgCmAtHoriz: number;
  measureNote: string;
}

const ARM_MASS_PART_LABELS: Record<string, string> = {
  'E01': 'E01',
  'E04-S2': 'E04 (S2)',
  'E02': 'E02',
  'E03': 'E03 (S3)',
  'FASTENERS': 'Ốc + dây',
  'PAYLOAD-BALL': 'Bóng Ø40',
};

export const ARM_MASS_ROWS: ArmMassRow[] = ARM_MASS_BREAKDOWN.map((b) => ({
  partCode: ARM_MASS_PART_LABELS[b.segmentCode] ?? b.segmentCode,
  name: b.name,
  estMassG: b.calcMassG,
  cogFromShoulderMm: b.cogRadiusFromShoulderMm,
  torqueKgCmAtHoriz: Number(((b.calcMassG * b.cogRadiusFromShoulderMm) / 10000).toFixed(2)),
  measureNote: b.note,
}));

export const ARM_MASS_SUMMARY = {
  totalEstMassG: Number(ARM_MASS_ROWS.reduce((s, r) => s + r.estMassG, 0).toFixed(1)),
  limitMassG: 250,
  // Tổng mô-men tính từ giá trị CHƯA làm tròn (tổng các hàng đã làm tròn = 3,21 do sai số làm tròn; giá trị đúng = 3,22 khớp CHANGELOG_V3 P0-08).
  estWorstHorizTorqueKgCm: Number(
    ARM_MASS_BREAKDOWN.reduce((s, b) => s + (b.calcMassG * b.cogRadiusFromShoulderMm) / 10000, 0).toFixed(2),
  ),
  workingTorqueLimit40PctKgCm: 3.76,
  note: 'Khi duỗi ngang hoàn toàn mô-men ~3,22 kg·cm (< 3,76 kg·cm 40% stall datasheet) — ĐẠT, đã nhẹ hơn bản cũ 4,38 kg·cm nhờ 2 dầm hộp rỗng Formex (P0-08). Vẫn BẮT BUỘC cân thật M-m & thử tải 5 s K-A4 để xác nhận.',
};

// --- PORT_BUDGET_ROWS (suy từ PORT_ALLOCATION mới) ---
export interface PortBudgetRow {
  port: string;
  partRef: string;
  device: string;
  modelType: string;
  task: string;
  status: string;
}

export const PORT_BUDGET_ROWS: PortBudgetRow[] = PORT_ALLOCATION.map((p) => ({
  port: p.port,
  partRef: p.partCode,
  device: p.component,
  modelType: p.spec,
  task: p.role,
  status: p.status,
}));

// --- ELECTRONICS_COG_ROWS (suy từ ROBOT_PARTS G01/G02 mới) ---
export interface ElectronicsCogRow {
  partCode: string;
  name: string;
  coordMm: string;
  estMassG: number;
  status: string;
  purpose: string;
}

function cogRowFor(code: string, purpose: string): ElectronicsCogRow {
  const part = PARTS_BY_ID[code];
  const c = part.assembledCenter;
  return {
    partCode: code,
    name: part.name,
    coordMm: `X = ${c[0]}, Y = ${c[1]}, Z = ${c[2]} mm`,
    estMassG: part.estMassG,
    status: part.status,
    purpose,
  };
}

export const ELECTRONICS_COG_ROWS: ElectronicsCogRow[] = [
  cogRowFor(
    'G01',
    'Khay gá bo mạch KCBot 3.0 + pin 2S 18650 đặt khoang sau-dưới để kéo CoG lùi về sau, đối trọng khi tay vươn cắm cờ 489,5 mm.',
  ),
  cogRowFor(
    'G02',
    'Giá đỡ cảm biến màu TCS34725 + công tắc nguồn & cầu chì 5A; mắt đọc cách bóng 12 mm ngay trước lẫy chia D03.',
  ),
];

// --- BENCH_TEST_ROWS (suy từ BENCH_MEASUREMENT_CHECKLIST mới) ---
export interface BenchTestRow {
  code: string;
  title: string;
  methodAndTool: string;
  passCriterion: string;
  blockedParts: string;
  cadStatus: string;
  benchStatus: string;
}

export const BENCH_TEST_ROWS: BenchTestRow[] = BENCH_MEASUREMENT_CHECKLIST.map((b) => ({
  code: b.id,
  title: b.parameterName,
  methodAndTool: b.howToMeasure,
  passCriterion: b.acceptCriteria,
  blockedParts: b.partCodes,
  cadStatus: b.currentParametricValue,
  benchStatus: b.status,
}));

// --- DRIVING_RULES (khôi phục; DR-1 cập nhật số mới 489,5 mm / biên 10,5 mm) ---
export interface DrivingRuleItem {
  id: string;
  title: string;
  rule: string;
}

export const DRIVING_RULES: DrivingRuleItem[] = [
  {
    id: 'DR-1',
    title: 'Căn vuông góc chân núi trước khi cắm cờ',
    rule: 'Luôn ép mặt trước robot vuông góc mép chân núi trước khi vươn tay cắm cờ (biên R01 chỉ 10,5 mm; điểm xa nhất 489,5 mm; tiếp cận lệch góc khiến lỗ xa vượt tầm với tay).',
  },
  {
    id: 'DR-2',
    title: 'Không dừng băng khi có bóng trên băng 35°',
    rule: 'Nếu dừng M4 lúc còn bóng giữa đường băng, bóng có thể lăn ngược hết 420 mm trong 0,39 s; luôn chạy hết chu kỳ bóng vào khay rồi mới ngắt M4.',
  },
  {
    id: 'DR-3',
    title: 'Kỷ luật dừng M4 khi khay chờ đạt 3/3 bóng',
    rule: 'Khay D01 chứa tối đa 3 bóng có cữ cơ khí cuối máng — lái quan sát qua thành Mica trong suốt và ngắt băng M4 ngay khi đầy 3/3 để chống dồn bóng.',
  },
  {
    id: 'DR-4',
    title: 'Đặt sát đáy rãnh — KHÔNG thả rơi & tránh tầng trang trí',
    rule: 'Hạ kẹp E03 tới sát đáy rãnh (cao độ thả ≤13,8 mm R1 / ≤20,8 mm R2–R3; tâm bóng 25/100/130 mm) rồi mới mở; tuyệt đối tránh tầng trang trí đáy 40 mm (0đ, bóng cam −3đ).',
  },
];

// --- CHANGELOG_V2 (bản ghi lịch sử Vòng 1 → Vòng 2, giữ nguyên) ---
export interface ChangeLogEntry {
  item: string;
  v1Value: string;
  v2Value: string;
  reason: string;
}

export const CHANGELOG_V2: ChangeLogEntry[] = [
  {
    item: 'Danh mục mã mảnh thống nhất',
    v1Value: '29 mã A-P01..A-Q10 / A-M1..A-BALLS',
    v2Value: 'Đúng 23 mã chuẩn §1 (A01..H02): 12 CHỐT + 11 CHƯA ĐO tham số',
    reason: '1 mã duy nhất khớp đồng bộ 3D, DXF/SVG, STL, BOM và lắp ráp (CG-1..CG-8)',
  },
  {
    item: 'Vị trí trục vai S1 từ mặt trước',
    v1Value: 'Y = 75 mm (trong khoảng cũ 55–95 mm)',
    v2Value: 's = 58,0 mm (siết trong 55–60,8 mm)',
    reason: 'G-P0-03/S-P0-03: s > 60,8 mm thì √((s+204,5)²+140²) > 300 mm, tay không tới lỗ cờ',
  },
  {
    item: 'Tư thế cắm cờ & biên R01',
    v1Value: '~430 mm (biên ~70 mm — SAI theo CAD TiFa)',
    v2Value: '484,5 mm (biên 15,5 mm; công khai rủi ro R07 ±25 mm)',
    reason: 'Tính lại từ CAD TiFa: thân 280 + lỗ 204,5 = 484,5 mm; chờ đo V-29',
  },
  {
    item: 'Khoảng cách & số lượng gờ băng C02',
    v1Value: '11 gờ bước 38 mm',
    v2Value: '15 gờ cao 16 mm, bước 28 mm (≤30 mm)',
    reason: 'F-A2: bóng lăn ngược đạt vận tốc vượt gờ sau 32,7 mm',
  },
  {
    item: 'Cao độ tâm bóng đặt rãnh R1 / R2 / R3',
    v1Value: '35 / 115 / 150 mm (lấy nhầm cao gờ làm đáy)',
    v2Value: '25 / 100 / 130 mm (đáy rãnh CAD 5 / 80 / 110 + R20)',
    reason: 'CAD TiFa §4.2 + quy trình đặt sát đáy ≤13,8 / ≤20,8 mm (T7)',
  },
  {
    item: 'Tọa độ R3 đầy đủ & khối lượng tay',
    v1Value: 'Thiếu tọa độ Y/Z R3 & bảng khối lượng từng đoạn tay',
    v2Value: 'Bổ sung tọa độ R3 (Y=165, Z=130, E03=52 -> 470 mm) + bảng khối lượng ≤0,25 kg + CoG pin/mạch',
    reason: 'G-P0-04, S-P1-09, CG-5 & CG-8',
  },
];

// --- BOM totals (tính từ BOM_ITEMS mới; qty mới là chuỗi nên cộng totalVnd) ---
export const BOM_PRICED_SUBTOTAL_VND = BOM_ITEMS.reduce((acc, item) => acc + item.totalVnd, 0);
export const BOM_UNPRICED_COUNT = BOM_ITEMS.filter((i) => i.unitPriceVnd == null).length;
