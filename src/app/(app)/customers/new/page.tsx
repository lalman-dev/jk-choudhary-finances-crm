import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { CustomerForm } from "./customer-form";

export const metadata: Metadata = { title: "Add customer" };

export default function NewCustomerPage() {
  return (
    <>
      <Header title="Add customer" />
      <main className="flex-1 p-6">
        <CustomerForm />
      </main>
    </>
  );
}
