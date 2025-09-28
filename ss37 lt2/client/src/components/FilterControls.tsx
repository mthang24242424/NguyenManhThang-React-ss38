import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import React, { useState, useRef } from 'react';

interface FilterControlsProps {
  onBookAdded: () => void;
  onSearchChange: (term: string) => void;
  onFilterChange: (category: string) => void;
  onSortChange: (sort: string) => void;
  onClear: () => void;
}

const FilterControls: React.FC<FilterControlsProps> = ({
  onBookAdded,
  onSearchChange,
  onFilterChange,
  onSortChange,
  onClear
}) => {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [year, setYear] = useState<number | ''>('');
  const [category, setCategory] = useState('');
  const [errors, setErrors] = useState<{ title?: string; author?: string; year?: string; category?: string }>({});
  const titleRef = useRef<HTMLInputElement>(null);

  const handleAdd = async () => {
    const newErrors: typeof errors = {};

    if (!title.trim()) newErrors.title = 'Tên sách không được để trống';
    if (!author.trim()) newErrors.author = 'Tác giả không được để trống';
    if (year === '' || year < 0) newErrors.year = 'Năm xuất bản không hợp lệ';
    if (!category.trim()) newErrors.category = 'Thể loại không được để trống';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const res = await fetch('http://localhost:8080/books');
      const books = await res.json();

      if (books.some((b: any) => b.title.toLowerCase() === title.trim().toLowerCase())) {
        setErrors({ title: 'Tên sách đã tồn tại' });
        return;
      }

      await fetch('http://localhost:8080/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), author: author.trim(), year, category })
      });

      // reset form
      setTitle('');
      setAuthor('');
      setYear('');
      setCategory('');
      setErrors({});
      setOpen(false);

      // refocus
      setTimeout(() => titleRef.current?.focus(), 200);

      // reload
      onBookAdded();
    } catch (error) {
      console.error('Error adding book:', error);
    }
  };

  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <LibraryBooksIcon sx={{ fontSize: 40 }} />
        <div className="text-[30px] font-bold">Book Library Manager</div>
      </div>

      {/* Add Button */}
      <Button variant="contained" onClick={() => setOpen(true)} sx={{ mb: 2 }}>
        ADD BOOK
      </Button>

      {/* Modal Add Book */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Thêm sách mới</DialogTitle>
        <DialogContent className="flex flex-col gap-4 mt-2">
          <TextField
            inputRef={titleRef}
            label="Tên sách"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={!!errors.title}
            helperText={errors.title}
            autoFocus
          />
          <TextField
            label="Tác giả"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            error={!!errors.author}
            helperText={errors.author}
          />
          <TextField
            type="number"
            label="Năm xuất bản"
            value={year}
            onChange={(e) => setYear(e.target.value === '' ? '' : Number(e.target.value))}
            error={!!errors.year}
            helperText={errors.year}
          />
          <TextField
            label="Thể loại"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            error={!!errors.category}
            helperText={errors.category}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAdd}>
            Add
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bộ lọc */}
      <div className="mt-[15px] flex flex-wrap gap-4 items-center bg-white p-4 rounded-2xl shadow-md mb-4">
        <TextField
          label="Search by title or author"
          variant="outlined"
          size="small"
          className="w-[300px]"
          onChange={(e) => onSearchChange(e.target.value)}
        />
        <FormControl size="small" className="w-40">
          <InputLabel>Category</InputLabel>
          <Select label="Category" defaultValue="all" onChange={(e) => onFilterChange(e.target.value)}>
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="Science">Science</MenuItem>
            <MenuItem value="Novel">Novel</MenuItem>
            <MenuItem value="History">History</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" className="w-40">
          <InputLabel>Sort</InputLabel>
          <Select label="Sort" defaultValue="az" onChange={(e) => onSortChange(e.target.value)}>
            <MenuItem value="az">Title A → Z</MenuItem>
            <MenuItem value="za">Title Z → A</MenuItem>
            <MenuItem value="yearAsc">Year ↑</MenuItem>
            <MenuItem value="yearDesc">Year ↓</MenuItem>
          </Select>
        </FormControl>
        <Button variant="outlined" onClick={onClear}>
          CLEAR
        </Button>
      </div>
    </>
  );
};

export default FilterControls;
