import { IconButton } from '@mui/material';
import { Delete, Edit } from '@mui/icons-material';
import React from 'react';

interface TaskItemProps {
  id: number;
  title: string;
  author: string;
  year: number;
  category: string;
  onDelete: (id: number) => void;
  onEdit: (book: {
    id: number;
    title: string;
    author: string;
    year: number;
    category: string;
  }) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({
  id,
  title,
  author,
  year,
  category,
  onDelete,
  onEdit,
}) => {
  return (
    <div className="flex items-center justify-between bg-white p-3 rounded-xl shadow-sm mb-2">
      <div className="flex flex-col">
        <span className="font-medium text-[16px]">{title}</span>
        <span className="text-[12px] text-[#888]">
          {author} • {year} • {category}
        </span>
      </div>
      <div>
        <IconButton onClick={() => onEdit({ id, title, author, year, category })}>
          <Edit />
        </IconButton>
        <IconButton onClick={() => onDelete(id)}>
          <Delete />
        </IconButton>
      </div>
    </div>
  );
};

export default TaskItem;
