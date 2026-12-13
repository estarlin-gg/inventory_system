import { Spinner } from "@material-tailwind/react";

export const Loading = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-3 bg-white/90 dark:bg-gray-900/90">
      <Spinner color="blue" className="h-10 w-10" />
      <p className="text-sm text-gray-500 dark:text-gray-400">Cargando...</p>
    </div>
  );
};
