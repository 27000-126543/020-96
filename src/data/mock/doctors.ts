import type { Doctor } from "../types";

export const doctors: Doctor[] = [
  { id: "d-01", name: "王志远", clinicId: "c-01", title: "主任医师", yearsExperience: 22 },
  { id: "d-02", name: "刘芳", clinicId: "c-01", title: "副主任医师", yearsExperience: 14 },
  { id: "d-03", name: "陈昊", clinicId: "c-01", title: "主治医师", yearsExperience: 8 },
  { id: "d-04", name: "李雪", clinicId: "c-01", title: "执业医师", yearsExperience: 4 },

  { id: "d-05", name: "赵明华", clinicId: "c-02", title: "主任医师", yearsExperience: 25 },
  { id: "d-06", name: "孙雅婷", clinicId: "c-02", title: "副主任医师", yearsExperience: 12 },
  { id: "d-07", name: "周磊", clinicId: "c-02", title: "主治医师", yearsExperience: 7 },
  { id: "d-08", name: "吴敏", clinicId: "c-02", title: "执业医师", yearsExperience: 3 },

  { id: "d-09", name: "黄建国", clinicId: "c-03", title: "主任医师", yearsExperience: 19 },
  { id: "d-10", name: "郑思琪", clinicId: "c-03", title: "副主任医师", yearsExperience: 11 },
  { id: "d-11", name: "何伟", clinicId: "c-03", title: "主治医师", yearsExperience: 6 },

  { id: "d-12", name: "林婉清", clinicId: "c-04", title: "副主任医师", yearsExperience: 15 },
  { id: "d-13", name: "谢宇航", clinicId: "c-04", title: "主治医师", yearsExperience: 9 },
  { id: "d-14", name: "罗嘉欣", clinicId: "c-04", title: "执业医师", yearsExperience: 5 },

  { id: "d-15", name: "徐文博", clinicId: "c-05", title: "主任医师", yearsExperience: 20 },
  { id: "d-16", name: "苏晓琳", clinicId: "c-05", title: "主治医师", yearsExperience: 10 },
  { id: "d-17", name: "韩冰", clinicId: "c-05", title: "执业医师", yearsExperience: 4 },

  { id: "d-18", name: "邓志强", clinicId: "c-06", title: "副主任医师", yearsExperience: 16 },
  { id: "d-19", name: "唐雨桐", clinicId: "c-06", title: "主治医师", yearsExperience: 7 },
  { id: "d-20", name: "冯浩然", clinicId: "c-06", title: "执业医师", yearsExperience: 3 },
];

export const getDoctorName = (id: string): string => {
  const d = doctors.find((x) => x.id === id);
  return d ? d.name : id;
};

export const getDoctorsByClinic = (clinicId: string) =>
  doctors.filter((d) => d.clinicId === clinicId);
