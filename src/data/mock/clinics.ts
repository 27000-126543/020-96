import type { Clinic } from "../types";

export const clinics: Clinic[] = [
  { id: "c-01", name: "雅康口腔·上海静安总院", city: "上海", establishedYear: 2015 },
  { id: "c-02", name: "雅康口腔·北京朝阳分院", city: "北京", establishedYear: 2017 },
  { id: "c-03", name: "雅康口腔·广州天河分院", city: "广州", establishedYear: 2018 },
  { id: "c-04", name: "雅康口腔·深圳南山分院", city: "深圳", establishedYear: 2019 },
  { id: "c-05", name: "雅康口腔·杭州西湖分院", city: "杭州", establishedYear: 2020 },
  { id: "c-06", name: "雅康口腔·成都高新分院", city: "成都", establishedYear: 2021 },
];

export const getClinicName = (id: string): string => {
  const c = clinics.find((x) => x.id === id);
  return c ? c.name.replace("雅康口腔·", "") : id;
};

export const getClinicShortName = (id: string): string => {
  const c = clinics.find((x) => x.id === id);
  if (!c) return id;
  return c.city + "店";
};
