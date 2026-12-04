import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bot,
  FileSpreadsheet,
  ListChecks,
  PlayCircle,
  RotateCcw,
} from 'lucide-react';
import {
  MATERIAL_LEGEND,
  PARTS_BY_ID,
  type PartGroup,
  type RobotPartSpec,
  type RobotPose,
} from './data/robotSpec';
import {
  RobotViewport,
  type ArmPosePreset,
  type CameraPreset,
  type SimulationStatus,
} from './components/RobotViewport';
import { ControlDock } from './components/ControlDock';
import { PartInspector } from './components/PartInspector';
import { AssemblyGuideDrawer } from './components/AssemblyGuideDrawer';
import { EngineerAssistant } from './components/EngineerAssistant';
import { DeliverablesModal } from './components/DeliverablesModal';
import type { CollisionAuditReport, RobotBuildResult } from './three/buildRobot';
import { downloadTextFile, exportObject3DToSTL } from './utils/exporters';

// Tất cả 8 nhóm mảnh luôn hiển thị (viewport mới không có UI bật/tắt nhóm).
const ALL_GROUPS_VISIBLE: Record<PartGroup, boolean> = {
  A: true,
  B: true,
  C: true,
  D: true,
  E: true,
  F: true,
  G: true,
  H: true,
};

export default function App() {
  // Kết quả build 3D (nhận qua onSceneReady) — dùng để xuất STL từng mảnh.
  const buildResultRef = useRef<RobotBuildResult | null>(null);

  const [pose, setPose] = useState<RobotPose>('stowed');
  const [explodePercent, setExplodePercent] = useState(0);
  const [showR01Box, setShowR01Box] = useState(false);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [cameraTrigger, setCameraTrigger] = useState<{ preset: CameraPreset; seq: number }>({
    preset: 'iso',
    seq: 0,
  });

  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [engineerOpen, setEngineerOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [deliverablesOpen, setDeliverablesOpen] = useState(false);
  const [auditReport, setAuditReport] = useState<CollisionAuditReport | null>(null);

  // 180s Match Simulation state — App tự chạy đồng hồ, viewport chỉ đọc simElapsedSec.
  const [isSimulating180s, setIsSimulating180s] = useState(false);
  const [simRunning, setSimRunning] = useState(false);
  const [simPlaybackRate, setSimPlaybackRate] = useState<0.5 | 1 | 2>(1);
  const [simElapsedSec, setSimElapsedSec] = useState(0);
  const [simStatus, setSimStatus] = useState<SimulationStatus | null>(null);

  const selectedPart: RobotPartSpec | null = selectedPartId
    ? PARTS_BY_ID[selectedPartId] ?? null
    : null;

  // RobotPose cũ -> ArmPosePreset mới ('exploded' là chế độ tách rời, không phải tư thế).
  const armPose: ArmPosePreset =
    pose === 'flag' ? 'flag_plant_484' : pose === 'reach_r3' ? 'reach_r3' : 'stowed';

  const handleSelectPose = useCallback((nextPose: RobotPose) => {
    setIsSimulating180s(false);
    setSimRunning(false);
    setPose(nextPose);
    if (nextPose === 'exploded') {
      setExplodePercent(100);
    } else {
      setExplodePercent(0);
    }
  }, []);

  const handleExplodeChange = useCallback((pct: number) => {
    setExplodePercent(pct);
    if (pct > 10) {
      setPose('exploded');
    } else if (pct === 0) {
      setPose('stowed');
    }
  }, []);

  const handleToggleSimMode = useCallback(() => {
    if (isSimulating180s) {
      setIsSimulating180s(false);
      setSimRunning(false);
    } else {
      setGuideOpen(false);
      setSelectedPartId(null);
      setExplodePercent(0);
      setPose('stowed');
      setSimElapsedSec(0);
      setSimRunning(true);
      setIsSimulating180s(true);
    }
  }, [isSimulating180s]);

  // Đồng hồ mô phỏng 180 s: App tự chạy, viewport đọc simElapsedSec qua prop.
  useEffect(() => {
    if (!isSimulating180s || !simRunning) return;
    const id = window.setInterval(() => {
      setSimElapsedSec((prev) => Math.min(180, prev + 0.1 * simPlaybackRate));
    }, 100);
    return () => window.clearInterval(id);
  }, [isSimulating180s, simRunning, simPlaybackRate]);

  // Dừng mô phỏng khi hết 180 s.
  useEffect(() => {
    if (simElapsedSec >= 180) setSimRunning(false);
  }, [simElapsedSec]);

  // Nhận scene + báo cáo kiểm toán từ viewport khi build xong.
  const handleSceneReady = useCallback(
    (buildResult: RobotBuildResult, report: CollisionAuditReport) => {
      buildResultRef.current = buildResult;
      setAuditReport(report);
    },
    []
  );

  const handleOpenDeliverables = useCallback(() => {
    setDeliverablesOpen(true);
  }, []);

  const handleExportSTL = useCallback((partId: string) => {
    const group = buildResultRef.current?.partGroups.get(partId);
    if (!group) return;
    const stl = exportObject3DToSTL(group);
    const spec = PARTS_BY_ID[partId];
    downloadTextFile(`${spec?.code ?? partId}.stl`, stl, 'model/stl');
  }, []);

  const handleAskEngineer = useCallback((part: RobotPartSpec) => {
    setEngineerOpen(true);
    setPendingPrompt(
      `Phân tích chi tiết ${part.code} (${part.name}, ${part.material}, ${part.dimensionsMm}) trên Bot 1 Mẫu A: lưu ý gia công, dung sai lắp ghép M3 và rủi ro cần thử thật.`
    );
  }, []);

  // Keyboard shortcut 'H' to toggle dock visibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'h') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#eef1f5] font-sans text-slate-900">
      {/* Full-bleed 3D CAD & Simulation Viewport */}
      <RobotViewport
        explodeFactor={explodePercent / 100}
        selectedPartCode={selectedPartId}
        onSelectPart={(code) => {
          setSelectedPartId(code);
          if (code) setEngineerOpen(false);
        }}
        visibleGroups={ALL_GROUPS_VISIBLE}
        isSimulating180s={isSimulating180s}
        simElapsedSec={simElapsedSec}
        onSimStatusChange={setSimStatus}
        armPose={armPose}
        showR01Box={showR01Box}
        showArenaTargets
        wireframeMode={wireframeMode}
        cameraPresetTrigger={cameraTrigger}
        onSceneReady={handleSceneReady}
      />

      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="fixed left-0 right-0 top-0 z-30 flex h-13 items-center justify-between border-b border-slate-200 bg-white px-4">
        {/* Zone 1: Brand Title */}
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="truncate text-sm font-bold tracking-tight text-slate-900">
            Bot 1 · ThingBot 01 (Mẫu A)
          </h1>
          <span className="hidden text-xs text-slate-500 sm:inline">
            Vòng 2 · 23 mảnh (12 chốt + 11 chờ đo) · Vai s=58 mm · 1:1 mm
          </span>
        </div>

        {/* Zone 2: Primary Actions */}
        <nav className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleSimMode}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              isSimulating180s
                ? 'border-emerald-700 bg-emerald-700 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <PlayCircle className="h-3.5 w-3.5" />
            Mô phỏng 180s
          </button>
          <button
            type="button"
            onClick={() => {
              setIsSimulating180s(false);
              setSimRunning(false);
              setGuideOpen((prev) => !prev);
            }}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              guideOpen
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Lắp ráp 12 bước</span>
          </button>
          <button
            type="button"
            onClick={handleOpenDeliverables}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Hồ sơ chế tạo</span>
          </button>
          <button
            type="button"
            onClick={() => setCameraTrigger((t) => ({ preset: 'iso', seq: t.seq + 1 }))}
            title="Đặt lại góc nhìn chuẩn"
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Đặt lại góc nhìn</span>
          </button>
        </nav>

        {/* Zone 3: Engineer AI CTA */}
        <button
          type="button"
          onClick={() => {
            setEngineerOpen((prev) => !prev);
            setSelectedPartId(null);
          }}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            engineerOpen
              ? 'bg-orange-600 text-white hover:bg-orange-700'
              : 'bg-slate-900 text-white hover:bg-slate-800'
          }`}
        >
          <Bot className="h-3.5 w-3.5" />
          Kỹ sư AI
        </button>
      </header>

      {/* Compact Material Legend (Bottom-Left, hidden when Assembly Drawer is open) */}
      {!guideOpen && !dockCollapsed && (
        <div className="pointer-events-none fixed bottom-24 left-4 z-20 hidden rounded-lg border border-slate-200 bg-white/95 px-3 py-2 shadow-sm xl:block">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Vật liệu · Tỉ lệ 1 unit = 1 mm
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {MATERIAL_LEGEND.map((item) => (
              <div key={item.key} className="flex items-center gap-1.5 text-[11px] text-slate-700">
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-[2px]"
                  style={{
                    backgroundColor: item.swatch,
                    border: `1px solid ${item.border ?? '#cbd5e1'}`,
                  }}
                />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assembly 12-Step Drawer */}
      <AssemblyGuideDrawer
        open={guideOpen}
        activeStep={activeStep}
        onSelectStep={setActiveStep}
        onClose={() => setGuideOpen(false)}
      />

      {/* Selected Part Technical Inspector */}
      <PartInspector
        part={selectedPart}
        onClose={() => setSelectedPartId(null)}
        onAskEngineer={handleAskEngineer}
        onDownloadSTL={(part) => handleExportSTL(part.id)}
      />

      {/* Engineer AI Side Panel */}
      <EngineerAssistant
        open={engineerOpen}
        onClose={() => setEngineerOpen(false)}
        contextPart={selectedPart}
        pendingPrompt={pendingPrompt}
        onClearPendingPrompt={() => setPendingPrompt(null)}
      />

      {/* Bottom Collapsible Control & 180s Simulation Dock */}
      <ControlDock
        collapsed={dockCollapsed}
        onToggleCollapsed={() => setDockCollapsed((p) => !p)}
        pose={pose}
        onSelectPose={handleSelectPose}
        explodePercent={explodePercent}
        onExplodeChange={handleExplodeChange}
        showR01Box={showR01Box}
        onToggleR01Box={() => setShowR01Box((p) => !p)}
        wireframeMode={wireframeMode}
        onToggleWireframeMode={() => setWireframeMode((p) => !p)}
        isSimulating180s={isSimulating180s}
        simRunning={simRunning}
        simPlaybackRate={simPlaybackRate}
        simStatus={simStatus}
        onToggleSimRunning={() => setSimRunning((p) => !p)}
        onChangeSimPlaybackRate={setSimPlaybackRate}
        onResetSim={() => {
          setSimElapsedSec(0);
          setSimRunning(true);
        }}
      />

      {/* Manufacturing Deliverables & Audit Modal (R01, Ports, Collision, DXF/SVG, STL, BOM, K-A1..A6) */}
      <DeliverablesModal
        open={deliverablesOpen}
        onClose={() => setDeliverablesOpen(false)}
        auditReport={auditReport}
        onExportSTL={handleExportSTL}
        onFocusPart={(partId) => {
          setIsSimulating180s(false);
          setSelectedPartId(partId);
        }}
      />
    </div>
  );
}
