import React, { useState } from "react";
import {
  Clock,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { useTasks } from "../context/TaskContext";
import PostponeModal from "./PostponeModal";
import { motion } from "framer-motion";

const TaskCard = ({ task }) => {
  const { completeTask, deleteTask } = useTasks();
  const [showPostponeModal, setShowPostponeModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-success-100 text-success-800 border-success-200";
      case "postponed":
        return "bg-warning-100 text-warning-800 border-warning-200";
      case "in-progress":
        return "bg-primary-100 text-primary-800 border-primary-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg-error-500";
      case "medium":
        return "bg-warning-500";
      default:
        return "bg-success-500";
    }
  };

  const isTaskOverdue = () =>
    new Date() > new Date(task.endTime) && task.status !== "completed";

  const handleComplete = async () => {
    setLoading(true);
    await completeTask(task._id);
    setLoading(false);
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      setLoading(true);
      await deleteTask(task._id);
      setLoading(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3 }}
        className={`card p-4 rounded-xl shadow-sm border transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
          isTaskOverdue() ? "border-l-4 border-l-error-500" : ""
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`w-3 h-3 rounded-full ${getPriorityColor(
                  task.priority
                )}`}
                title={`Priority: ${task.priority}`}
              />
              <h3 className="font-semibold text-gray-900 text-lg">
                {task.title}
              </h3>
            </div>
            <p className="text-primary-600 font-medium">{task.subject}</p>
          </div>

          <motion.span
            layout
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors duration-300 ${getStatusColor(
              task.status
            )}`}
          >
            {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
          </motion.span>
        </div>

        {/* Time Info */}
        <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(task.startTime)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>
              {formatTime(task.startTime)} - {formatTime(task.endTime)}
            </span>
          </div>
        </div>

        {/* Overdue Warning */}
        {isTaskOverdue() && (
          <div className="flex items-center gap-2 mb-4 p-2 bg-error-50 rounded-lg">
            <AlertCircle className="w-4 h-4 text-error-600" />
            <span className="text-sm text-error-700 font-medium">
              Task is overdue
            </span>
          </div>
        )}

        {/* Description */}
        {task.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-3">
            {task.description}
          </p>
        )}

        {/* Actions */}
        {task.status !== "completed" && (
          <div className="flex gap-2 pt-4 border-t border-gray-100">
            <button
              onClick={handleComplete}
              disabled={loading}
              aria-label="Mark task as complete"
              className="flex items-center gap-2 btn-success flex-1 disabled:opacity-50"
            >
              {loading ? (
                <span className="loader w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              Complete
            </button>

            <button
              onClick={() => setShowPostponeModal(true)}
              disabled={loading}
              aria-label="Postpone task"
              className="flex items-center gap-2 btn-warning flex-1 disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              Postpone
            </button>

            <button
              onClick={handleDelete}
              disabled={loading}
              aria-label="Delete task"
              className="flex items-center gap-2 px-3 py-2 text-error-600 hover:bg-error-50 rounded-lg transition-colors duration-200 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Completed Task Info */}
        {task.status === "completed" && task.completedAt && (
          <div className="pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2 text-success-600">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-sm font-medium">
                Completed on {formatDate(task.completedAt)} at{" "}
                {formatTime(task.completedAt)}
              </span>
            </div>
          </div>
        )}
      </motion.div>

      {/* Postpone Modal */}
      {showPostponeModal && (
        <PostponeModal task={task} onClose={() => setShowPostponeModal(false)} />
      )}
    </>
  );
};

export default TaskCard;
