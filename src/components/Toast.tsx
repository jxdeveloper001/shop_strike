"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function Toast() {
  const { toast } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="flex items-center gap-2 rounded-full bg-chocolate px-5 py-3 text-sm font-medium text-white shadow-xl"
            role="status"
          >
            <CheckCircle2 className="h-4 w-4 text-tan" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
