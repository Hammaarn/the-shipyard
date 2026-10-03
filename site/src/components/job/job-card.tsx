"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Clock, Coins, Tag } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface JobCardProps {
  title: string;
  category: string;
  budget: string;
  skills: string[];
  deadline: string;
  postedAgo: string;
  index?: number;
}

export function JobCard({
  title,
  category,
  budget,
  skills,
  deadline,
  postedAgo,
  index = 0,
}: JobCardProps) {
  const shouldReduce = useReducedMotion();

  return (
    <motion.article
      initial={shouldReduce ? {} : { opacity: 0, y: 12 }}
      whileInView={shouldReduce ? {} : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: shouldReduce ? 0 : 0.3,
        delay: shouldReduce ? 0 : index * 0.06,
        ease: [0.4, 0, 0.2, 1],
      }}
      /* Hover lift: -3px translateY. Subtle enough to be inviting,
         not enough to feel like a button. Shadow deepens warmly with gold tint. */
      whileHover={
        shouldReduce
          ? {}
          : { y: -3, transition: { duration: 0.18, ease: [0, 0, 0.2, 1] } }
      }
      className={cn(
        "group relative rounded-[var(--radius-lg)] border border-[var(--border)]",
        "bg-[var(--surface)] p-6",
        "transition-[border-color,box-shadow] duration-200 ease-out",
        "hover:border-[var(--gold)]/30 hover:shadow-[0_8px_24px_rgba(212,168,83,0.12),0_2px_8px_rgba(12,27,51,0.08)]"
      )}
    >
      {/* Category badge */}
      <div className="mb-3 flex items-center justify-between">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-[var(--radius-full)]",
            "bg-[var(--teal-subtle)] px-4 py-1.5 text-xs font-medium text-[var(--teal)]"
          )}
        >
          <Tag className="h-3 w-3" aria-hidden="true" />
          {category}
        </span>
        <span className="text-xs text-[var(--text-tertiary)]">{postedAgo}</span>
      </div>

      {/* Title — bolder weight creates instant hierarchy. 20px/700 > 18px/600. */}
      <h3
        className={cn(
          "mb-3 text-xl font-bold leading-tight text-[var(--text-primary)]",
          "transition-colors duration-200 group-hover:text-[var(--gold)]"
        )}
      >
        <a href="#" className="after:absolute after:inset-0">
          {title}
        </a>
      </h3>

      {/* Meta row — demoted to xs/tertiary so it reads as supporting info, not content */}
      <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-[var(--text-tertiary)]">
        <span className="inline-flex items-center gap-1.5">
          <Coins className="h-3.5 w-3.5 text-[var(--gold)]" aria-hidden="true" />
          {budget}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {deadline}
        </span>
      </div>

      {/* Skills */}
      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <span
            key={skill}
            className={cn(
              "rounded-[var(--radius-sm)] bg-[var(--gold-subtle)]/20",
              "px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]",
              "transition-colors duration-200 group-hover:bg-[var(--gold-subtle)]/50 group-hover:text-[var(--gold)]"
            )}
          >
            {skill}
          </span>
        ))}
      </div>
    </motion.article>
  );
}
