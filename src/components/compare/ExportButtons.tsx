import { useState } from "react";
import { FileText, FileSpreadsheet, Loader2, Download, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useQcStore } from "@/store/useQcStore";

interface Props {
  count: number;
  mode: "doctor" | "clinic";
}

export const ExportButtons = ({ count, mode }: Props) => {
  const [pdfLoading, setPdfLoading] = useState(false);
  const [excelLoading, setExcelLoading] = useState(false);
  const [pdfDone, setPdfDone] = useState(false);
  const [excelDone, setExcelDone] = useState(false);
  const pushToast = useQcStore((s) => s.pushToast);

  const typeLabel = mode === "doctor" ? "医生" : "门店";

  const runPdf = () => {
    if (count === 0) {
      pushToast("error", "请先选择对比对象");
      return;
    }
    setPdfLoading(true);
    setPdfDone(false);
    setTimeout(() => {
      setPdfLoading(false);
      setPdfDone(true);
      pushToast("success", `已生成 ${count} 位${typeLabel}的质控建议（PDF）`);
      setTimeout(() => setPdfDone(false), 3000);
    }, 1200);
  };

  const runExcel = () => {
    if (count === 0) {
      pushToast("error", "请先选择对比对象");
      return;
    }
    setExcelLoading(true);
    setExcelDone(false);
    setTimeout(() => {
      setExcelLoading(false);
      setExcelDone(true);
      pushToast("success", `已导出 ${count} 位${typeLabel}的对比表（Excel）`);
      setTimeout(() => setExcelDone(false), 3000);
    }, 800);
  };

  return (
    <div className="flex items-center gap-2">
      {count > 0 && <Badge tone="brand">{count} 位{typeLabel}</Badge>}
      <Button
        variant="ghost"
        className="border border-slate-200 bg-white"
        icon={pdfDone ? <Check className="w-4 h-4" /> : pdfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
        onClick={runPdf}
      >
        {pdfDone ? "已生成" : "导出 PDF 建议"}
      </Button>
      <Button
        icon={excelDone ? <Check className="w-4 h-4" /> : excelLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
        onClick={runExcel}
      >
        {excelDone ? "已导出" : "导出 Excel"}
      </Button>
    </div>
  );
};
