import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  ROBOT_PARTS,
  PartGroup,
  GRIP_OPEN_BALL,
  GRIP_OPEN_FLAG,
  GRIP_OPEN_WIDE,
  BALL_GRIP_OFFSET_MM,
  FLAG_GRIP_OFFSET_MM,
  solveArmIK,
  solveArmFK,
} from '../data/robotSpec';
import {
  buildRobotScene,
  RobotBuildResult,
  runCollisionAndScaleAudit,
  CollisionAuditReport,
  updateR01OverlayFromBox3,
} from '../three/buildRobot';

export type CameraPreset = 'iso' | 'front' | 'side' | 'top' | 'arm' | 'conveyor';
export type ArmPosePreset =
  | 'stowed'
  | 'intake'
  | 'reach_r1'
  | 'reach_r2'
  | 'reach_r3'
  | 'flag_plant_484';

export interface SimulationStatus {
  timeSec: number;
  stageNumber: number;
  stageTitle: string;
  stageDetail: string;
  r01LengthMm: number;
  r01Pass: boolean;
}

interface RobotViewportProps {
  explodeFactor: number; // 0 to 1
  selectedPartCode: string | null;
  onSelectPart: (code: string | null) => void;
  visibleGroups: Record<PartGroup, boolean>;
  isSimulating180s: boolean;
  simElapsedSec: number;
  onSimStatusChange?: (status: SimulationStatus) => void;
  armPose: ArmPosePreset;
  showR01Box: boolean;
  showArenaTargets: boolean;
  wireframeMode: boolean;
  cameraPresetTrigger: { preset: CameraPreset; seq: number };
  onSceneReady?: (
    buildResult: RobotBuildResult,
    auditReport: CollisionAuditReport
  ) => void;
}

// ============================================================================
// NGHIỆM ĐỘNG HỌC NGƯỢC 2-DOF IK CHÍNH XÁC CHO MỌI TƯ THẾ & MỤC TIÊU (P0-01, P0-03, P0-05)
// - R1 (Y_đáy = 25, Z = -205): thả bóng tại Y = 30.0, Z = -205.0 => cổ tay tại (Y = 30.0, Z = -171.0)
// - R2 (Y_đáy = 100, Z = -260): thả bóng tại Y = 106.0, Z = -260.0 => cổ tay tại (Y = 106.0, Z = -226.0)
// - R3 (Y_đáy = 130, Z = -305): thả bóng tại Y = 136.0, Z = -305.0 => cổ tay tại (Y = 136.0, Z = -271.0)
// - Máng chờ D01 (gắp bóng tại Y = 165, Z = +38 => cổ tay tại Y = 165.0, Z = +72.0)
// - Đỉnh núi cắm cờ (tâm lỗ Z = -344.5):
//   + Đưa cờ lên trên miệng lỗ (Y_cổ_tay = 265.0, Z_cổ_tay = -297.5 => tâm cờ Z = -344.5, đáy cờ Y = 170 > 160)
//   + Hạ thẳng đứng xuống đáy lỗ Y = 130.0 (Y_cổ_tay = 225.0, Z_cổ_tay = -297.5 => tâm cờ Y = 200.0, đáy cờ Y = 130.0)
// ============================================================================
const IK_TRAY_PICK = solveArmIK(165.0, -40.0);
const IK_R1_RELEASE = solveArmIK(30.0, -171.0);
const IK_R2_RELEASE = solveArmIK(106.0, -226.0);
const IK_R3_RELEASE = solveArmIK(136.0, -271.0);
const IK_FLAG_PICK = solveArmIK(295.0, -45.0);
const IK_FLAG_APPROACH = solveArmIK(265.0, -297.5);
const IK_FLAG_PLANT = solveArmIK(225.0, -297.5);

const POSE_ANGLES: Record<
  ArmPosePreset,
  {
    s1Deg: number;
    s2WorldDeg: number;
    gripperOpen: number;
    r01LengthMm: number;
    holdFlag: boolean;
  }
> = {
  // QUAN TRỌNG (P0-01): Góc gập cất S2 biểu diễn bằng -112.0° (thay vì +248°) để chuyển tiếp đơn điệu,
  // KHÔNG BAO GIỜ quét qua 0° hay +90°!
  stowed: {
    s1Deg: 68.0,
    s2WorldDeg: -112.0,
    gripperOpen: GRIP_OPEN_FLAG,
    r01LengthMm: 285.0,
    holdFlag: false,
  },
  intake: {
    s1Deg: 56.0,
    s2WorldDeg: -110.0,
    gripperOpen: GRIP_OPEN_WIDE,
    r01LengthMm: 285.0,
    holdFlag: false,
  },
  reach_r1: {
    s1Deg: IK_R1_RELEASE.s1Deg,
    s2WorldDeg: IK_R1_RELEASE.s2WorldDeg,
    gripperOpen: GRIP_OPEN_BALL,
    r01LengthMm: 363.0,
    holdFlag: false,
  },
  reach_r2: {
    s1Deg: IK_R2_RELEASE.s1Deg,
    s2WorldDeg: IK_R2_RELEASE.s2WorldDeg,
    gripperOpen: GRIP_OPEN_BALL,
    r01LengthMm: 418.0,
    holdFlag: false,
  },
  reach_r3: {
    s1Deg: IK_R3_RELEASE.s1Deg,
    s2WorldDeg: IK_R3_RELEASE.s2WorldDeg,
    gripperOpen: GRIP_OPEN_BALL,
    r01LengthMm: 463.0,
    holdFlag: false,
  },
  flag_plant_484: {
    s1Deg: IK_FLAG_PLANT.s1Deg,
    s2WorldDeg: IK_FLAG_PLANT.s2WorldDeg,
    gripperOpen: GRIP_OPEN_FLAG,
    r01LengthMm: 489.5,
    holdFlag: true,
  },
};

function lerp(a: number, b: number, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return a + (b - a) * clamped;
}

function smoothStep(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const s = c * c * (3 - 2 * c);
  return a + (b - a) * s;
}

// ============================================================================
// HÀM NỘI SUY CHUỖI 6 GIAI ĐOẠN TRận ĐẤU 180 GIÂY (LIÊN TỤC 100%, KHÔNG TELEPORT — P0-03)
// ============================================================================
function evaluate180sTimeline(tSec: number): {
  stageNumber: number;
  stageTitle: string;
  stageDetail: string;
  s1Deg: number;
  s2WorldDeg: number;
  gripperOpen: number;
  conveyorActive: boolean;
  wheelsActive: boolean;
  activeBallIndex: number | null; // 0 -> R1, 1 -> R2, 2 -> R3
  ballCarryAlpha: number;         // 0 = trên máng D01, 1 = trong mỏ kẹp E03
  ballDropProgress: number;       // 0 = tại điểm thả Y_release, 1 = chạm êm đáy rãnh Y_target
  ballsPlacedMask: [boolean, boolean, boolean];
  flagState: 'in_holder' | 'carried_by_gripper' | 'lowering_into_hole' | 'planted_in_hole';
  flagCarryAlpha: number;         // Nội suy mượt từ ống F02 vào giữa 2 ngón kẹp E03
  flagInsertAlpha: number;        // 0 = trên miệng lỗ (Y_đáy=170), 1 = chạm sàn đáy lỗ thật Ø45 (Y_đáy=130.0)
} {
  // Giai đoạn 1 (0 – 10s): Xuất phát trong tư thế thu gọn 285.0 × 240.0 × 310.0 mm (≤ 295 mm)
  if (tSec < 10) {
    return {
      stageNumber: 1,
      stageTitle: 'GĐ 1 (0–10s): Xuất phát thu gọn 285,0 mm ≤ 295 mm',
      stageDetail:
        'Khung 280 mm + con lăn B01 nhô 5 mm = 285,00 mm (xấu nhất 286,50 mm ≤ 295 mm, dư 8,50 mm). 4 motor TT tiến tới bãi bóng.',
      s1Deg: 68.0,
      s2WorldDeg: -112.0,
      gripperOpen: GRIP_OPEN_FLAG,
      conveyorActive: false,
      wheelsActive: true,
      activeBallIndex: null,
      ballCarryAlpha: 0,
      ballDropProgress: 0,
      ballsPlacedMask: [false, false, false],
      flagState: 'in_holder',
      flagCarryAlpha: 0,
      flagInsertAlpha: 0,
    };
  }

  // Giai đoạn 2 (10 – 35s): Cuốn bóng B01 + băng tải 35° + TCS34725 phân loại vào 2 làn 44.0 mm
  if (tSec < 35) {
    const p = (tSec - 10) / 25;
    return {
      stageNumber: 2,
      stageTitle: 'GĐ 2 (10–35s): Băng tải 35° & Chia 2 làn × 44,0 mm',
      stageDetail:
        'Con lăn B01 cuốn bóng Ø40 lên băng tải 35° (gờ 25 mm ≤ 30 mm). Cảm biến TCS34725 & lẫy S5 chia vào 2 làn rộng đúng 44,0 mm (độ rơ 4,0 mm).',
      s1Deg: smoothStep(68.0, IK_TRAY_PICK.s1Deg, p),
      s2WorldDeg: smoothStep(-112.0, IK_TRAY_PICK.s2WorldDeg, p),
      gripperOpen: smoothStep(GRIP_OPEN_FLAG, GRIP_OPEN_WIDE, p),
      conveyorActive: true,
      wheelsActive: p < 0.65,
      activeBallIndex: null,
      ballCarryAlpha: 0,
      ballDropProgress: 0,
      ballsPlacedMask: [false, false, false],
      flagState: 'in_holder',
      flagCarryAlpha: 0,
      flagInsertAlpha: 0,
    };
  }

  // Giai đoạn 3 (35 – 72s): Gắp bóng 1 -> Đặt êm vào rãnh thấp R1 (Y = 30.0 -> 25.0 mm, rơi 5.00 mm ≤ 13.8 mm, lệch ngang 0.00 mm)
  if (tSec < 72) {
    const localT = tSec - 35; // 0..37s
    let s1 = IK_TRAY_PICK.s1Deg;
    let s2 = IK_TRAY_PICK.s2WorldDeg;
    let open = GRIP_OPEN_BALL;
    let carryAlpha = 1;
    let dropProg = 0;
    let placedR1 = false;

    if (localT < 7) {
      // 0..7s: Đón bóng từ máng D01 vào kẹp E03 và khép kẹp về GRIP_OPEN_BALL (0.9722 -> khe đệm 40.00 mm)
      const k = localT / 7;
      carryAlpha = smoothStep(0, 1, k);
      open = smoothStep(GRIP_OPEN_WIDE, GRIP_OPEN_BALL, k);
    } else if (localT < 19) {
      // 7..19s: Vươn tay 2-DOF IK từ máng D01 tới đúng tâm rãnh R1 (Y_ball = 30.00, Z_ball = -205.00 mm)
      const k = (localT - 7) / 12;
      s1 = smoothStep(IK_TRAY_PICK.s1Deg, IK_R1_RELEASE.s1Deg, k);
      s2 = smoothStep(IK_TRAY_PICK.s2WorldDeg, IK_R1_RELEASE.s2WorldDeg, k);
      open = GRIP_OPEN_BALL;
    } else if (localT < 26) {
      // 19..26s: Mở kẹp S3 từ 0.9722 lên 1.0000 (khe đệm 41.00 mm), bóng rơi tự do đúng 5.00 mm từ Y=30.0 xuống đáy rãnh R1 Y=25.0 mm
      const k = (localT - 19) / 7;
      s1 = IK_R1_RELEASE.s1Deg;
      s2 = IK_R1_RELEASE.s2WorldDeg;
      open = smoothStep(GRIP_OPEN_BALL, GRIP_OPEN_WIDE, Math.min(1, k * 1.5));
      dropProg = smoothStep(0, 1, k);
    } else {
      // 26..37s: Bóng 1 đã nằm yên ở R1 (25, -205), tay máy thu về vị trí đón bóng 2
      const k = (localT - 26) / 11;
      s1 = smoothStep(IK_R1_RELEASE.s1Deg, IK_TRAY_PICK.s1Deg, k);
      s2 = smoothStep(IK_R1_RELEASE.s2WorldDeg, IK_TRAY_PICK.s2WorldDeg, k);
      open = GRIP_OPEN_WIDE;
      placedR1 = true;
    }

    return {
      stageNumber: 3,
      stageTitle: 'GĐ 3 (35–72s): Đặt bóng R1 (Rơi 5,00 mm ≤ 13,8 mm, Lệch 0,00 mm)',
      stageDetail:
        'IK chính xác (S1=-54,38°, S2=-91,68°): tâm bóng ở (Y=30,0, Z=-205,0 mm), mở S3=0,97→1,00 đặt bóng rơi đúng 5,00 mm xuống đáy R1 (Y=25,0 mm).',
      s1Deg: s1,
      s2WorldDeg: s2,
      gripperOpen: open,
      conveyorActive: true,
      wheelsActive: false,
      activeBallIndex: placedR1 ? null : 0,
      ballCarryAlpha: carryAlpha,
      ballDropProgress: dropProg,
      ballsPlacedMask: [placedR1, false, false],
      flagState: 'in_holder',
      flagCarryAlpha: 0,
      flagInsertAlpha: 0,
    };
  }

  // Giai đoạn 4 (72 – 108s): Gắp bóng 2 -> Đặt êm vào rãnh giữa R2 (Y = 106.0 -> 100.0 mm, rơi 6.00 mm ≤ 20.8 mm, lệch ngang 0.00 mm)
  if (tSec < 108) {
    const localT = tSec - 72; // 0..36s
    let s1 = IK_TRAY_PICK.s1Deg;
    let s2 = IK_TRAY_PICK.s2WorldDeg;
    let open = GRIP_OPEN_BALL;
    let carryAlpha = 1;
    let dropProg = 0;
    let placedR2 = false;

    if (localT < 6) {
      const k = localT / 6;
      carryAlpha = smoothStep(0, 1, k);
      open = smoothStep(GRIP_OPEN_WIDE, GRIP_OPEN_BALL, k);
    } else if (localT < 18) {
      const k = (localT - 6) / 12;
      s1 = smoothStep(IK_TRAY_PICK.s1Deg, IK_R2_RELEASE.s1Deg, k);
      s2 = smoothStep(IK_TRAY_PICK.s2WorldDeg, IK_R2_RELEASE.s2WorldDeg, k);
      open = GRIP_OPEN_BALL;
    } else if (localT < 25) {
      const k = (localT - 18) / 7;
      s1 = IK_R2_RELEASE.s1Deg;
      s2 = IK_R2_RELEASE.s2WorldDeg;
      open = smoothStep(GRIP_OPEN_BALL, GRIP_OPEN_WIDE, Math.min(1, k * 1.5));
      dropProg = smoothStep(0, 1, k);
    } else {
      const k = (localT - 25) / 11;
      s1 = smoothStep(IK_R2_RELEASE.s1Deg, IK_TRAY_PICK.s1Deg, k);
      s2 = smoothStep(IK_R2_RELEASE.s2WorldDeg, IK_TRAY_PICK.s2WorldDeg, k);
      open = GRIP_OPEN_WIDE;
      placedR2 = true;
    }

    return {
      stageNumber: 4,
      stageTitle: 'GĐ 4 (72–108s): Đặt bóng R2 (Rơi 6,00 mm ≤ 20,8 mm, Lệch 0,00 mm)',
      stageDetail:
        'IK chính xác (S1=-17,75°, S2=-86,58°): tâm bóng ở (Y=106,0, Z=-260,0 mm), đặt êm rơi đúng 6,00 mm xuống đáy R2 (Y=100,0 mm). R01 = 418,00 mm.',
      s1Deg: s1,
      s2WorldDeg: s2,
      gripperOpen: open,
      conveyorActive: false,
      wheelsActive: false,
      activeBallIndex: placedR2 ? null : 1,
      ballCarryAlpha: carryAlpha,
      ballDropProgress: dropProg,
      ballsPlacedMask: [true, placedR2, false],
      flagState: 'in_holder',
      flagCarryAlpha: 0,
      flagInsertAlpha: 0,
    };
  }

  // Giai đoạn 5 (108 – 142s): Gắp bóng 3 -> Đặt êm vào rãnh cao R3 (Y = 136.0 -> 130.0 mm, rơi 6.00 mm ≤ 20.8 mm, lệch ngang 0.00 mm)
  if (tSec < 142) {
    const localT = tSec - 108; // 0..34s
    let s1 = IK_TRAY_PICK.s1Deg;
    let s2 = IK_TRAY_PICK.s2WorldDeg;
    let open = GRIP_OPEN_BALL;
    let carryAlpha = 1;
    let dropProg = 0;
    let placedR3 = false;

    if (localT < 6) {
      const k = localT / 6;
      carryAlpha = smoothStep(0, 1, k);
      open = smoothStep(GRIP_OPEN_WIDE, GRIP_OPEN_BALL, k);
    } else if (localT < 18) {
      const k = (localT - 6) / 12;
      s1 = smoothStep(IK_TRAY_PICK.s1Deg, IK_R3_RELEASE.s1Deg, k);
      s2 = smoothStep(IK_TRAY_PICK.s2WorldDeg, IK_R3_RELEASE.s2WorldDeg, k);
      open = GRIP_OPEN_BALL;
    } else if (localT < 25) {
      const k = (localT - 18) / 7;
      s1 = IK_R3_RELEASE.s1Deg;
      s2 = IK_R3_RELEASE.s2WorldDeg;
      open = smoothStep(GRIP_OPEN_BALL, GRIP_OPEN_WIDE, Math.min(1, k * 1.5));
      dropProg = smoothStep(0, 1, k);
    } else {
      const k = (localT - 25) / 9;
      s1 = smoothStep(IK_R3_RELEASE.s1Deg, IK_FLAG_PICK.s1Deg, k);
      s2 = smoothStep(IK_R3_RELEASE.s2WorldDeg, IK_FLAG_PICK.s2WorldDeg, k);
      open = smoothStep(GRIP_OPEN_WIDE, 0.35, k);
      placedR3 = true;
    }

    return {
      stageNumber: 5,
      stageTitle: 'GĐ 5 (108–142s): Đặt bóng R3 (Rơi 6,00 mm ≤ 20,8 mm, Lệch 0,00 mm)',
      stageDetail:
        'IK chính xác (S1=-10,60°, S2=-70,58°): tâm bóng ở (Y=136,0, Z=-305,0 mm), đặt êm rơi đúng 6,00 mm xuống đáy R3 (Y=130,0 mm). R01 = 463,00 mm.',
      s1Deg: s1,
      s2WorldDeg: s2,
      gripperOpen: open,
      conveyorActive: false,
      wheelsActive: false,
      activeBallIndex: placedR3 ? null : 2,
      ballCarryAlpha: carryAlpha,
      ballDropProgress: dropProg,
      ballsPlacedMask: [true, true, placedR3],
      flagState: 'in_holder',
      flagCarryAlpha: 0,
      flagInsertAlpha: 0,
    };
  }

  // Giai đoạn 6 (142 – 180s): Kẹp cán cờ F01 (Ø10 × 140 mm) từ ống F02 -> Vươn tới tâm lỗ Z = -344.50 mm -> Hạ chạm sàn đáy lỗ Y = 130.00 mm -> Thu tay gọn
  const localT = tSec - 142; // 0..38s
  if (localT < 8) {
    // 142..150s: Đưa cán cờ F01 từ ống F02 vào đúng tâm kẹp cờ z_wrist = -47.0 mm và khép kẹp về GRIP_OPEN_FLAG (0.1389 -> khe đệm 10.00 mm)
    const k = localT / 8;
    return {
      stageNumber: 6,
      stageTitle: 'GĐ 6 (142–180s): Kẹp cờ Ø10×140 mm tại open = 0,14 (Khe đệm 10,00 mm)',
      stageDetail:
        'Kẹp cán cờ Ø10 tại z_wrist = -47,00 mm (mút ngón ở -52,00 mm bằng đúng mép trước cán cờ -52,00 mm). Rút cờ lên khỏi ống F02.',
      s1Deg: IK_FLAG_PICK.s1Deg,
      s2WorldDeg: IK_FLAG_PICK.s2WorldDeg,
      gripperOpen: smoothStep(0.35, GRIP_OPEN_FLAG, k),
      conveyorActive: false,
      wheelsActive: false,
      activeBallIndex: null,
      ballCarryAlpha: 0,
      ballDropProgress: 1,
      ballsPlacedMask: [true, true, true],
      flagState: 'carried_by_gripper',
      flagCarryAlpha: smoothStep(0, 1, k),
      flagInsertAlpha: 0,
    };
  } else if (localT < 20) {
    // 150..162s: Vươn tay đưa cán cờ tới ngay trên miệng lỗ Ø45 đỉnh núi (Z_pole = -344.50 mm, Y_bottom > 160 mm)
    const k = (localT - 8) / 12;
    return {
      stageNumber: 6,
      stageTitle: 'GĐ 6 (142–180s): Vươn tới tâm lỗ đỉnh núi 484,50 mm (Mesh 489,50 mm ≤ 500 mm)',
      stageDetail:
        'Động học 2-DOF IK đưa tâm cán cờ tới đúng Z = -344,50 mm (484,50 mm từ mặt sau, lệch ngang 0,00 mm). Điểm xa nhất mesh = 489,50 mm ≤ 500 mm (dư +10,50 mm).',
      s1Deg: smoothStep(IK_FLAG_PICK.s1Deg, IK_FLAG_APPROACH.s1Deg, k),
      s2WorldDeg: smoothStep(IK_FLAG_PICK.s2WorldDeg, IK_FLAG_APPROACH.s2WorldDeg, k),
      gripperOpen: GRIP_OPEN_FLAG,
      conveyorActive: false,
      wheelsActive: false,
      activeBallIndex: null,
      ballCarryAlpha: 0,
      ballDropProgress: 1,
      ballsPlacedMask: [true, true, true],
      flagState: 'carried_by_gripper',
      flagCarryAlpha: 1,
      flagInsertAlpha: 0,
    };
  } else if (localT < 28) {
    // 162..170s: Hạ thẳng đứng cán cờ xuống lỗ thật Ø45×30 mm cho tới khi đáy cán chạm đúng sàn lỗ Y = 130.00 mm (tâm cán ở Y = 200.00 mm)
    const k = (localT - 20) / 8;
    return {
      stageNumber: 6,
      stageTitle: 'GĐ 6 (142–180s): Hạ cờ vào lỗ thật Ø45×30 mm chạm sàn đáy Y = 130,00 mm',
      stageDetail:
        'Cán cờ 140 mm hạ thẳng đứng theo tâm lỗ Z = -344,50 mm xuống chạm sàn đáy lỗ Y = 130,00 mm (tâm cán Y = 200,00 mm, xuyên = 0,00 mm).',
      s1Deg: smoothStep(IK_FLAG_APPROACH.s1Deg, IK_FLAG_PLANT.s1Deg, k),
      s2WorldDeg: smoothStep(IK_FLAG_APPROACH.s2WorldDeg, IK_FLAG_PLANT.s2WorldDeg, k),
      gripperOpen: k > 0.8 ? smoothStep(GRIP_OPEN_FLAG, 0.55, (k - 0.8) / 0.2) : GRIP_OPEN_FLAG,
      conveyorActive: false,
      wheelsActive: false,
      activeBallIndex: null,
      ballCarryAlpha: 0,
      ballDropProgress: 1,
      ballsPlacedMask: [true, true, true],
      flagState: 'lowering_into_hole',
      flagCarryAlpha: 1,
      flagInsertAlpha: smoothStep(0, 1, k),
    };
  } else {
    // 170..180s: Cờ đã đứng vững trong lỗ Ø45×30 mm (tâm Y=200, Z=-344.5), tay máy thu gọn về 285.00 mm hoàn tất trận đấu
    const k = (localT - 28) / 10;
    return {
      stageNumber: 6,
      stageTitle: 'GĐ 6 (170–180s): Hoàn tất cắm cờ & Thu gọn tay máy 285,00 mm',
      stageDetail:
        'Cờ đội F01 (140 mm) đứng vững trong lỗ Ø45×30 mm tại 484,50 mm. Tay máy thu về 285,00 mm ≤ 295 mm kết thúc chuỗi 180s.',
      s1Deg: smoothStep(IK_FLAG_PLANT.s1Deg, 68.0, k),
      s2WorldDeg: smoothStep(IK_FLAG_PLANT.s2WorldDeg, -112.0, k),
      gripperOpen: smoothStep(0.55, GRIP_OPEN_FLAG, k),
      conveyorActive: false,
      wheelsActive: false,
      activeBallIndex: null,
      ballCarryAlpha: 0,
      ballDropProgress: 1,
      ballsPlacedMask: [true, true, true],
      flagState: 'planted_in_hole',
      flagCarryAlpha: 1,
      flagInsertAlpha: 1,
    };
  }
}

export const RobotViewport: React.FC<RobotViewportProps> = ({
  explodeFactor,
  selectedPartCode,
  onSelectPart,
  visibleGroups,
  isSimulating180s,
  simElapsedSec,
  onSimStatusChange,
  armPose,
  showR01Box,
  showArenaTargets,
  wireframeMode,
  cameraPresetTrigger,
  onSceneReady,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const buildRef = useRef<RobotBuildResult | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const explodeRef = useRef(explodeFactor);
  explodeRef.current = explodeFactor;

  const isSimRef = useRef(isSimulating180s);
  isSimRef.current = isSimulating180s;

  const simSecRef = useRef(simElapsedSec);
  simSecRef.current = simElapsedSec;

  const armPoseRef = useRef(armPose);
  armPoseRef.current = armPose;

  const selectedCodeRef = useRef(selectedPartCode);
  selectedCodeRef.current = selectedPartCode;

  const onSimStatusRef = useRef(onSimStatusChange);
  onSimStatusRef.current = onSimStatusChange;

  const currentArmAnglesRef = useRef({
    s1: 68.0,
    s2World: -112.0,
    grip: GRIP_OPEN_FLAG,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);
    scene.fog = new THREE.FogExp2(0x0b1120, 0.00045);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      1,
      5000
    );
    camera.position.set(490, 410, -470);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.target.set(0, 145, -75);
    controls.maxDistance = 2000;
    controls.minDistance = 100;
    controlsRef.current = controls;

    // Hệ thống chiếu sáng studio kỹ thuật
    const ambient = new THREE.AmbientLight(0xe2e8f0, 0.85);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0x38bdf8, 0x0f172a, 0.55);
    scene.add(hemi);

    const dirMain = new THREE.DirectionalLight(0xffffff, 1.45);
    dirMain.position.set(420, 720, -450);
    dirMain.castShadow = true;
    dirMain.shadow.mapSize.width = 2048;
    dirMain.shadow.mapSize.height = 2048;
    dirMain.shadow.camera.near = 50;
    dirMain.shadow.camera.far = 1800;
    const d = 500;
    dirMain.shadow.camera.left = -d;
    dirMain.shadow.camera.right = d;
    dirMain.shadow.camera.top = d;
    dirMain.shadow.camera.bottom = -d;
    scene.add(dirMain);

    const dirBack = new THREE.DirectionalLight(0x60a5fa, 0.65);
    dirBack.position.set(-400, 320, 480);
    scene.add(dirBack);

    // Mặt sân thi đấu Y = 0
    const grid = new THREE.GridHelper(1400, 28, 0x38bdf8, 0x1e293b);
    grid.position.y = 0;
    scene.add(grid);

    const floorGeo = new THREE.PlaneGeometry(1400, 1400);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.35 });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Dựng mô hình Robot Mẫu A (23 mã chi tiết — Vòng 3)
    const built = buildRobotScene();
    buildRef.current = built;
    scene.add(built.root);

    // Chạy kiểm toán tự động Vòng 3 ngay khi dựng xong
    const auditReport = runCollisionAndScaleAudit(built);
    if (onSceneReady) {
      onSceneReady(built, auditReport);
    }

    // Raycaster chọn từng mảnh 3D
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const visibleMeshes = built.interactableMeshes.filter((m) => {
        let p: THREE.Object3D | null = m;
        while (p) {
          if (!p.visible) return false;
          p = p.parent;
        }
        return true;
      });

      const hits = raycaster.intersectObjects(visibleMeshes, false);
      if (hits.length > 0) {
        const hitCode = hits[0].object.userData.partCode as string;
        if (hitCode) {
          onSelectPart(hitCode);
          return;
        }
      }
      onSelectPart(null);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const visibleMeshes = built.interactableMeshes.filter(
        (m) => m.visible && m.parent?.visible
      );
      const hits = raycaster.intersectObjects(visibleMeshes, false);
      renderer.domElement.style.cursor =
        hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // Vòng lặp Render & Hoạt cảnh 60fps
    const clock = new THREE.Clock();
    let animId = 0;
    let lastStatusEmit = 0;
    let lastR01OverlayUpdate = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      controls.update();

      // 1. Áp dụng Exploded View (0% -> 100%) cho toàn bộ 23 nhóm chi tiết
      const exp = explodeRef.current;
      for (const spec of ROBOT_PARTS) {
        const grp = built.partGroups.get(spec.code);
        if (!grp) continue;
        const [dxSpec, dySpec, dzSpec] = spec.explodedOffset;
        const targetVec = new THREE.Vector3(
          dySpec * exp,
          dzSpec * exp,
          dxSpec * exp
        );

        if (spec.code === 'E01' || spec.code === 'E02' || spec.code === 'E03') {
          grp.position.lerp(
            new THREE.Vector3(0, (dzSpec - 120) * 0.25 * exp, -dxSpec * 0.2 * exp),
            0.18
          );
        } else if (spec.code === 'F01') {
          // F01 được điều khiển riêng bên dưới theo trạng thái cắm cờ + explode
        } else {
          grp.position.lerp(targetVec, 0.18);
        }
      }

      // 2. Nội suy góc tay máy 2 bậc (S1, S2_world) & Mỏ kẹp S3 + Mô phỏng 180s
      let targetS1 = POSE_ANGLES[armPoseRef.current].s1Deg;
      let targetS2World = POSE_ANGLES[armPoseRef.current].s2WorldDeg;
      let targetGrip = POSE_ANGLES[armPoseRef.current].gripperOpen;
      let runConveyor = false;
      let runWheels = false;

      const expF01Spec = ROBOT_PARTS.find((p) => p.code === 'F01')!.explodedOffset;
      const expF01Vec = new THREE.Vector3(
        expF01Spec[1] * exp,
        expF01Spec[2] * exp,
        expF01Spec[0] * exp
      );

      if (isSimRef.current) {
        const simState = evaluate180sTimeline(simSecRef.current);
        targetS1 = simState.s1Deg;
        targetS2World = simState.s2WorldDeg;
        targetGrip = simState.gripperOpen;
        runConveyor = simState.conveyorActive;
        runWheels = simState.wheelsActive;

        currentArmAnglesRef.current.s1 = lerp(
          currentArmAnglesRef.current.s1,
          targetS1,
          0.28
        );
        currentArmAnglesRef.current.s2World = lerp(
          currentArmAnglesRef.current.s2World,
          targetS2World,
          0.28
        );
        currentArmAnglesRef.current.grip = lerp(
          currentArmAnglesRef.current.grip,
          targetGrip,
          0.28
        );

        // Tính tọa độ cổ tay, tâm kẹp bóng và tâm kẹp cờ theo đúng FK Vòng 3
        const fk = solveArmFK(
          currentArmAnglesRef.current.s1,
          currentArmAnglesRef.current.s2World
        );
        const gripperBallPos = new THREE.Vector3(
          0,
          fk.ballCenterY,
          fk.ballCenterZ
        );
        const gripperFlagPos = new THREE.Vector3(
          0,
          fk.flagCenterY - 25,
          fk.flagCenterZ
        );

        // Cập nhật vị trí liên tục của 3 bóng ghi điểm R1, R2, R3 (KHÔNG TELEPORT — P0-03)
        built.animRefs.simScoringBalls.forEach((sb, idx) => {
          if (simState.ballsPlacedMask[idx]) {
            // Đã đặt nằm yên chính xác trong lòng rãnh R1 (25, -205), R2 (100, -260) hoặc R3 (130, -305)
            sb.mesh.position.copy(sb.troughTargetPos);
          } else if (simState.activeBallIndex === idx) {
            if (simState.ballDropProgress > 0) {
              // Đang mở kẹp đặt bóng êm xuống đáy rãnh (rơi 5.0 mm ở R1 hoặc 6.0 mm ở R2/R3, lệch ngang 0.00 mm!)
              const releasePos = new THREE.Vector3(
                0,
                sb.releaseY,
                sb.troughTargetPos.z
              );
              sb.mesh.position.lerpVectors(
                releasePos,
                sb.troughTargetPos,
                simState.ballDropProgress
              );
            } else {
              // Đang di chuyển mượt từ máng chờ D01 vào giữa 2 đệm mút E03 và đi theo mỏ kẹp tới rãnh
              sb.mesh.position.lerpVectors(
                sb.trayPos,
                gripperBallPos,
                simState.ballCarryAlpha
              );
            }
          } else {
            // Đang nằm chờ trên máng D01 (Làn 1 x=-24.5 hoặc Làn 2 x=+24.5)
            sb.mesh.position.copy(sb.trayPos);
          }
        });

        // Cập nhật vị trí liên tục của cờ đội F01 (cao 140 mm, hạ vào lỗ thật Ø45×30 mm chạm sàn đáy Y=130.00 mm — P0-03, P0-06)
        const holderPos = built.animRefs.flagDefaultPos.clone().add(expF01Vec);
        // Cán cờ dài 140 mm (y_local ∈ [-70..+70]): khi chạm sàn đáy lỗ Y = 130.00 mm thì tâm cán cờ ở Y = 130 + 70 = 200.00 mm!
        const plantedInHolePos = new THREE.Vector3(0, 200.0, -344.5).add(
          expF01Vec
        );

        if (simState.flagState === 'in_holder') {
          built.animRefs.flagGroup.position.copy(holderPos);
        } else if (simState.flagState === 'carried_by_gripper') {
          const targetFlagGrip = gripperFlagPos.clone().add(expF01Vec);
          built.animRefs.flagGroup.position.lerpVectors(
            holderPos,
            targetFlagGrip,
            simState.flagCarryAlpha
          );
        } else if (simState.flagState === 'lowering_into_hole') {
          // Hạ thẳng đứng dọc theo tâm lỗ Z = -344.50 mm xuống chạm sàn đáy lỗ Y = 130.00 mm (tâm Y = 200.00 mm)
          const targetFlagGrip = gripperFlagPos.clone().add(expF01Vec);
          built.animRefs.flagGroup.position.set(
            0,
            lerp(targetFlagGrip.y, plantedInHolePos.y, simState.flagInsertAlpha),
            plantedInHolePos.z
          );
        } else {
          // Đã cắm đứng vững trong lỗ thật Ø45×30 mm trên đỉnh núi
          built.animRefs.flagGroup.position.copy(plantedInHolePos);
        }
      } else {
        // Chế độ chọn tư thế tĩnh (Pose Preset)
        currentArmAnglesRef.current.s1 = lerp(
          currentArmAnglesRef.current.s1,
          targetS1,
          0.16
        );
        currentArmAnglesRef.current.s2World = lerp(
          currentArmAnglesRef.current.s2World,
          targetS2World,
          0.16
        );
        currentArmAnglesRef.current.grip = lerp(
          currentArmAnglesRef.current.grip,
          targetGrip,
          0.16
        );

        const poseCfg = POSE_ANGLES[armPoseRef.current];
        const fk = solveArmFK(
          currentArmAnglesRef.current.s1,
          currentArmAnglesRef.current.s2World
        );

        // Đặt bóng minh họa tương ứng với tư thế đang chọn
        built.animRefs.simScoringBalls.forEach((sb, idx) => {
          if (
            (armPoseRef.current === 'reach_r1' && idx === 0) ||
            (armPoseRef.current === 'reach_r2' && idx === 1) ||
            (armPoseRef.current === 'reach_r3' && idx === 2)
          ) {
            sb.mesh.position.set(0, fk.ballCenterY, fk.ballCenterZ);
          } else {
            sb.mesh.position.copy(sb.trayPos);
          }
        });

        if (poseCfg.holdFlag) {
          // Khi chọn tư thế cắm cờ 484.5 mm: cán cờ được giữ tại đúng tâm lỗ Z = -344.50 mm (cổ tay Z = -297.50 mm, offset -47.00 mm)
          built.animRefs.flagGroup.position.set(
            expF01Vec.x,
            fk.flagCenterY - 25 + expF01Vec.y,
            fk.flagCenterZ + expF01Vec.z
          );
        } else {
          built.animRefs.flagGroup.position
            .copy(built.animRefs.flagDefaultPos)
            .add(expF01Vec);
        }
      }

      // Áp dụng góc quay vào khớp vai S1, khớp khuỷu S2 và giữ cụm kẹp E03 nằm ngang (rotation.x = 0)
      const rad1 = (currentArmAnglesRef.current.s1 * Math.PI) / 180;
      const rad2 = (currentArmAnglesRef.current.s2World * Math.PI) / 180;
      built.animRefs.shoulderPivot.rotation.x = rad1;
      built.animRefs.elbowPivot.rotation.x = rad2 - rad1;
      built.animRefs.wristPivot.rotation.x = -rad2; // Giữ mỏ kẹp E03 luôn nằm ngang trong thế giới (P0-01)

      // Đóng mở 2 ngón kẹp S3 theo công thức chuẩn padGap = 5.0 + 36.0 * open
      const fingerOffset = 8.5 + currentArmAnglesRef.current.grip * 18.0;
      built.animRefs.gripperLeftFinger.position.x = -fingerOffset;
      built.animRefs.gripperRightFinger.position.x = fingerOffset;

      // 3. Cập nhật nhãn kích thước hộp kiểm R01 đo trực tiếp từ Box3 của mesh (P1-10)
      if (elapsed - lastR01OverlayUpdate > 0.12) {
        lastR01OverlayUpdate = elapsed;
        const measured = updateR01OverlayFromBox3(
          built,
          isSimRef.current ? 'SIM BOX3' : armPoseRef.current.toUpperCase()
        );

        if (
          isSimRef.current &&
          onSimStatusRef.current &&
          elapsed - lastStatusEmit > 0.12
        ) {
          lastStatusEmit = elapsed;
          const simState = evaluate180sTimeline(simSecRef.current);
          onSimStatusRef.current({
            timeSec: simSecRef.current,
            stageNumber: simState.stageNumber,
            stageTitle: simState.stageTitle,
            stageDetail: simState.stageDetail,
            r01LengthMm: measured.lengthMm,
            r01Pass: measured.lengthMm <= 500.05,
          });
        }
      }

      // 4. Hoạt cảnh bánh xe, con lăn cuốn B01 và băng tải 35°
      if (runWheels) {
        built.animRefs.wheels.forEach((w) => {
          w.rotation.x -= dt * 7.5;
        });
      }

      if (runConveyor || armPoseRef.current === 'intake') {
        built.animRefs.intakeRoller.rotation.x -= dt * 11.0;
        built.animRefs.conveyorRollers.forEach((r) => {
          r.rotation.x -= dt * 9.5;
        });
        built.animRefs.flipperGate.rotation.y = Math.sin(elapsed * 3.5) * 0.45;
        built.animRefs.escapementGate.rotation.x =
          Math.sin(elapsed * 4.2) * 0.35;

        built.animRefs.ballsInRobot.forEach((b) => {
          b.phase = (b.phase + dt * 0.36) % 1;
          const p = b.phase;
          if (p < 0.7) {
            const u = p / 0.7;
            b.mesh.position.set(
              0,
              lerp(56, 158, u),
              lerp(-106, 28, u)
            );
          } else {
            const u = (p - 0.7) / 0.3;
            const laneX = b.isOrange ? -24.5 : 24.5; // Làn 1 (-24.5) hoặc Làn 2 (+24.5) rộng 44.0 mm
            b.mesh.position.set(
              lerp(0, laneX, Math.min(1, u * 2)),
              lerp(160, 150, u),
              lerp(34, 108, u)
            );
          }
          b.mesh.visible = exp < 0.15;
        });
      } else {
        built.animRefs.ballsInRobot.forEach((b, idx) => {
          const laneX = b.isOrange ? -24.5 : 24.5;
          b.mesh.position.set(laneX, 154, 56 + idx * 24);
          b.mesh.visible = exp < 0.15 && !isSimRef.current;
        });
      }

      built.animRefs.simScoringBalls.forEach((sb) => {
        sb.mesh.visible = exp < 0.15;
      });

      // 5. Highlight mảnh đang được chọn
      const sel = selectedCodeRef.current;
      built.partGroups.forEach((grp, code) => {
        const isSelected = sel === code;
        grp.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            const mat = m.material;
            if (
              mat &&
              !Array.isArray(mat) &&
              'emissive' in mat &&
              (mat as THREE.MeshStandardMaterial).emissive
            ) {
              const stdMat = mat as THREE.MeshStandardMaterial;
              if (isSelected) {
                stdMat.emissive.setHex(0x1d4ed8);
                stdMat.emissiveIntensity =
                  0.45 + 0.25 * Math.sin(elapsed * 6);
              } else {
                stdMat.emissive.setHex(0x000000);
                stdMat.emissiveIntensity = 0;
              }
            }
          }
        });
      });

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.dispose();
    };
  }, []);

  // Cập nhật ẩn/hiện theo Nhóm A..H
  useEffect(() => {
    const built = buildRef.current;
    if (!built) return;
    for (const spec of ROBOT_PARTS) {
      const grp = built.partGroups.get(spec.code);
      if (grp) {
        grp.visible = !!visibleGroups[spec.group];
      }
    }
  }, [visibleGroups]);

  // Ẩn/hiện hộp kiểm R01 và mục tiêu R1/R2/R3/Núi
  useEffect(() => {
    const built = buildRef.current;
    if (!built) return;
    built.animRefs.r01BoxGroup.visible = showR01Box;
    built.animRefs.arenaGroup.visible = showArenaTargets;
  }, [showR01Box, showArenaTargets]);

  // Chế độ Wireframe
  useEffect(() => {
    const built = buildRef.current;
    if (!built) return;
    built.interactableMeshes.forEach((m) => {
      if (m.material && !Array.isArray(m.material)) {
        (m.material as THREE.MeshStandardMaterial).wireframe = wireframeMode;
      }
    });
  }, [wireframeMode]);

  // Chuyển góc nhìn Camera nhanh
  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl || cameraPresetTrigger.seq === 0) return;

    switch (cameraPresetTrigger.preset) {
      case 'iso':
        cam.position.set(490, 410, -470);
        ctrl.target.set(0, 145, -75);
        break;
      case 'front':
        cam.position.set(0, 200, -680);
        ctrl.target.set(0, 145, -80);
        break;
      case 'side':
        cam.position.set(680, 210, -100);
        ctrl.target.set(0, 155, -100);
        break;
      case 'top':
        cam.position.set(0, 860, -90);
        ctrl.target.set(0, 120, -90);
        break;
      case 'arm':
        cam.position.set(360, 350, -390);
        ctrl.target.set(0, 230, -210);
        break;
      case 'conveyor':
        cam.position.set(320, 260, -180);
        ctrl.target.set(0, 115, -20);
        break;
    }
    ctrl.update();
  }, [cameraPresetTrigger]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative select-none overflow-hidden"
      title="Kéo chuột trái để xoay 3D • Cuộn để phóng to/thu nhỏ • Nhấp vào từng mảnh để xem thông số & bản vẽ"
    />
  );
};
