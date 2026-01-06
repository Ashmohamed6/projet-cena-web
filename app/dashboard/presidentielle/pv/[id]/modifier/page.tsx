"use client";

import { use } from "react";
import FormulairePV from "@/components/pv/FormulairePV";

export default function ModifierPVPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  
  return (
    <FormulairePV
      typeElection="presidentielle"
      mode="edit"
      pvId={parseInt(id)}
    />
  );
}