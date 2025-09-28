import React, { useEffect, useState } from 'react';
import TaskItem from './TaskItem';
import FilterControls from './FilterControls';
import CircularProgress from '@mui/material/CircularProgress';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from '@mui/material';

interface Book {
  id: number;
  title: string;
  author: string;
  year: number;
  category: string;
}

const TaskList: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editBook, setEditBook] = useState<Book | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:8080/books');
      const data = await res.json();
      setBooks(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching books:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const filteredBooks = books.filter((book) =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteConfirm = async () => {
    if (deleteId !== null) {
      try {
        await fetch(`http://localhost:8080/books/${deleteId}`, {
          method: 'DELETE',
        });
        setDeleteId(null);
        fetchBooks();
      } catch (err) {
        console.error('Error deleting book:', err);
      }
    }
  };

  const handleUpdate = async () => {
    if (!editBook) return;

    if (!editBook.title.trim()) {
      alert('Tên sách không được để trống');
      return;
    }
    if (!editBook.author.trim()) {
      alert('Tên tác giả không được để trống');
      return;
    }
    if (!editBook.category.trim()) {
      alert('Thể loại không được để trống');
      return;
    }
    if (!editBook.year || editBook.year < 0) {
      alert('Năm xuất bản không hợp lệ');
      return;
    }

    try {
      await fetch(`http://localhost:8080/books/${editBook.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editBook),
      });
      setEditBook(null);
      fetchBooks();
    } catch (err) {
      console.error('Error updating book:', err);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
        <div className="flex flex-col items-center gap-3">
          <CircularProgress />
          <span className="text-gray-600 font-medium">Đang tải dữ liệu...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-10">
      {/* Thanh Filter + Add Book */}
      <FilterControls onBookAdded={fetchBooks} onSearchChange={setSearchTerm} />

      {/* Danh sách sách */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        {filteredBooks.length > 0 ? (
          filteredBooks.map((book) => (
            <TaskItem
              key={book.id}
              id={book.id}
              title={book.title}
              author={book.author}
              year={book.year}
              category={book.category}
              onDelete={(id) => setDeleteId(id)}
              onEdit={(book) => setEditBook(book)}
            />
          ))
        ) : (
          <div className="text-gray-500 text-center col-span-2">
            Không tìm thấy sách nào phù hợp.
          </div>
        )}
      </div>

      {/* Modal xác nhận xóa */}
      <Dialog open={deleteId !== null} onClose={() => setDeleteId(null)}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogContent>Bạn có chắc chắn muốn xóa quyển sách này không?</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDeleteConfirm}>
            OK
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal cập nhật */}
      <Dialog open={!!editBook} onClose={() => setEditBook(null)} fullWidth maxWidth="sm">
        <DialogTitle>Cập nhật thông tin sách</DialogTitle>
        <DialogContent className="flex flex-col gap-4 mt-2">
          <TextField
            label="Tên sách"
            value={editBook?.title || ''}
            onChange={(e) =>
              setEditBook((prev) => (prev ? { ...prev, title: e.target.value } : prev))
            }
          />
          <TextField
            label="Tác giả"
            value={editBook?.author || ''}
            onChange={(e) =>
              setEditBook((prev) => (prev ? { ...prev, author: e.target.value } : prev))
            }
          />
          <TextField
            type="number"
            label="Năm xuất bản"
            value={editBook?.year || ''}
            onChange={(e) =>
              setEditBook((prev) =>
                prev ? { ...prev, year: Number(e.target.value) } : prev
              )
            }
          />
          <TextField
            label="Thể loại"
            value={editBook?.category || ''}
            onChange={(e) =>
              setEditBook((prev) =>
                prev ? { ...prev, category: e.target.value } : prev
              )
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditBook(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdate}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default TaskList;
