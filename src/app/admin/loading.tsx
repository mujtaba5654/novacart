import { LoadingState } from "@/components/admin/LoadingState";

export default function AdminLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <LoadingState />
    </div>
  );
}
