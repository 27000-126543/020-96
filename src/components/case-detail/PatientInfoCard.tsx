import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { User2, MapPin, Stethoscope, Calendar, FileText, Clock } from "lucide-react";
import type { DentalCase } from "@/data/types";
import { getClinicName, getDoctorName, doctors } from "@/data/mock";
import { formatDate } from "@/utils/format";

interface Props {
  data: DentalCase;
}

export const PatientInfoCard = ({ data: c }: Props) => {
  const doctor = doctors.find((d) => d.id === c.doctorId);
  const stageTone =
    c.currentStage === "完成"
      ? "success"
      : c.currentStage.startsWith("复诊")
      ? "brand"
      : c.currentStage === "初戴" || c.currentStage === "试戴"
      ? "warn"
      : "outline";

  return (
    <Card hoverable>
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex items-start gap-4 min-w-[280px]">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-semibold shadow-sm ${
              c.patientGender === "男"
                ? "bg-gradient-to-br from-brand-50 to-brand-100 text-brand-700"
                : "bg-gradient-to-br from-warn-50 to-warn-100 text-warn-600"
            }`}
          >
            {c.patientName.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="text-lg font-semibold text-slate-800 tracking-tight">
                {c.patientName}
              </div>
              <span className="text-xs text-slate-500">
                {c.patientGender} · {c.patientAge}岁
              </span>
              <Badge tone={stageTone as any}>{c.currentStage}</Badge>
            </div>
            <div className="text-xs text-slate-600 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              病例号 <span className="font-mono font-medium text-slate-700">{c.id}</span>
            </div>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-3 min-w-[400px]">
          <div>
            <div className="qc-label mb-1 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> 所属门店
            </div>
            <div className="text-sm font-medium text-slate-700">{getClinicName(c.clinicId)}</div>
          </div>
          <div>
            <div className="qc-label mb-1 flex items-center gap-1">
              <Stethoscope className="w-3 h-3" /> 主治医生
            </div>
            <div className="text-sm font-medium text-slate-700">
              {getDoctorName(c.doctorId)}
              <span className="ml-1 text-slate-500 text-xs">· {doctor?.title}</span>
            </div>
          </div>
          <div>
            <div className="qc-label mb-1 flex items-center gap-1">
              <User2 className="w-3 h-3" /> 病例类型
            </div>
            <div className="text-sm font-medium text-slate-700">{c.caseType}</div>
          </div>
          <div>
            <div className="qc-label mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> 建档日期
            </div>
            <div className="text-sm font-medium text-slate-700 tabular-nums">
              {formatDate(c.createdAt)}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Clock className="w-3.5 h-3.5" />
            最近更新 {formatDate(c.notes[c.notes.length - 1]?.createdAt ?? c.createdAt)}
          </div>
          <div className="flex gap-2">
            <Badge tone="brand">全口咬合评估</Badge>
            <Badge tone="outline">规范化检查</Badge>
          </div>
        </div>
      </div>
    </Card>
  );
};
