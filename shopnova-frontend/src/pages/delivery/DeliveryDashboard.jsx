import React, { useEffect, useState } from "react";
import { dashboardAPI } from "../../services/api";
import { Truck, MapPin, CheckCircle2 } from "lucide-react";

export default function DeliveryDashboard() {
  const [tasks, setTasks] = useState([]);

  const loadTasks = () => {
    dashboardAPI.getDeliveryTasks().then(setTasks).catch(console.error);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleStatusChange = async (orderNumber, status) => {
    await dashboardAPI.updateDeliveryStatus(orderNumber, status);
    loadTasks();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 text-white space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <Truck className="w-6 h-6 text-amber-400" /> Delivery Partner Console
      </h1>

      {tasks.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-slate-400 text-sm">
          No active delivery shipments yet. Place an order first to test!
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <div key={task.order_id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-amber-400">{task.order_number}</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-emerald-400 font-semibold">
                    {task.status}
                  </span>
                </div>
                <div className="text-xs text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {task.customer_address?.full_name} • {task.customer_address?.street}, {task.customer_address?.city} ({task.customer_address?.pincode})
                </div>
                <div className="text-xs text-slate-400">
                  Amount: ₹{task.total_amount.toLocaleString("en-IN")} ({task.payment_method})
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {["Shipped", "Out for Delivery", "Delivered"].map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(task.order_number, st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      task.status === st
                        ? "bg-amber-400 text-slate-950 border-amber-400"
                        : "bg-slate-950 border-slate-800 hover:border-amber-400"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}