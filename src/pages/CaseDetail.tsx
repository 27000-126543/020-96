import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Share2 } from "lucide-react";
import { getCaseById } from "@/data/mock";
import { PatientInfoCard } from "@/components/case-detail/PatientInfoCard";
import { MaterialCheckList } from "@/components/case-detail/MaterialCheckList";
import { TreatmentTimeline } from "@/components/case-detail/TreatmentTimeline";
import { DoctorNotes } from "@/components/case-detail/DoctorNotes";
import { AuditActionBar } from "@/components/case-detail/AuditActionBar";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function CaseDetail() {
  const { caseId } = useParams<{ caseId: string }>();
  const nav = useNavigate();
  const data = caseId ? getCaseById(caseId) : undefined;

  if (!data) {
    return (
      <div className="animate-fade-up max-w-3xl mx-auto">
        <EmptyState
          title="病例不存在"
          subtitle={`未找到病例编号 ${caseId}，请返回列表后重新选择`}
          action={
            <Button variant="primary" onClick={() => nav("/")}>
              <ArrowLeft className="w-4 h-4" /> 返回评估完整度
            </Button>
          }
          className="my-20"
        />
      </div>
    );
  }

  return (
    <div className="animate-fade-up pb-8">
      <div className="flex items-center justify-between mb-4 pt-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => nav(-1)}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-brand-700 hover:bg-brand-50 transition"
            title="返回"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-800">
              病例抽查详情
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              核查材料完整性、医生备注及治疗阶段，质控操作仅针对流程规范。
            </p>
          </div>
        </div>
        <Button variant="ghost" className="border border-slate-200 bg-white" icon={<Share2 className="w-4 h-4" />}>
          分享病例
        </Button>
      </div>

      <div className="space-y-5">
        <PatientInfoCard data={data} />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3">
            <MaterialCheckList data={data} />
          </div>
          <div className="lg:col-span-2">
            <TreatmentTimeline stages={data.stages} />
          </div>
        </div>

        <DoctorNotes notes={data.notes} caseData={data} />

        <AuditActionBar caseId={data.id} caseData={data} />
      </div>
    </div>
  );
}
