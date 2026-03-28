import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import * as api from '../services/api';
import { HiPlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: i * 0.06, duration: 0.35 },
  }),
  exit: { opacity: 0, scale: 0.9, y: -10, transition: { duration: 0.25 } },
};

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchNotes = useCallback(async () => {
    try {
      const res = await api.getNotes();
      setNotes(res.data || []);
    } catch (err) {
      console.error('Notes fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      await api.createNote({ content });
      setContent('');
      setShowForm(false);
      fetchNotes();
    } catch (err) {
      console.error('Create note error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!content.trim() || !editingNote) return;
    setSubmitting(true);
    try {
      await api.updateNote(editingNote.id, { content });
      setContent('');
      setEditingNote(null);
      fetchNotes();
    } catch (err) {
      console.error('Update note error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteNote(id);
      fetchNotes();
    } catch (err) {
      console.error('Delete note error:', err);
    }
  };

  const openEdit = (note) => {
    setEditingNote(note);
    setContent(note.content);
  };

  const closeModal = () => {
    setShowForm(false);
    setEditingNote(null);
    setContent('');
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 border-3 rounded-full"
          style={{
            borderColor: 'var(--border-color)',
            borderTopColor: 'var(--accent-primary)',
          }}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Notes"
        subtitle="Capture your thoughts and study notes"
        action={
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setContent(''); setShowForm(true); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'var(--accent-gradient)' }}
          >
            <HiPlus className="w-4 h-4" /> New Note
          </motion.button>
        }
      />

      {/* Notes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {notes.map((note, i) => (
            <motion.div
              key={note.id}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              layout
              whileHover={{ y: -4, boxShadow: 'var(--shadow-lg)' }}
              className="glass-card group relative"
            >
              {/* Hover Actions */}
              <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <motion.button
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => openEdit(note)}
                  className="p-1.5 rounded-lg"
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <HiOutlinePencil className="w-3.5 h-3.5" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleDelete(note.id)}
                  className="p-1.5 rounded-lg"
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--danger)',
                  }}
                >
                  <HiOutlineTrash className="w-3.5 h-3.5" />
                </motion.button>
              </div>

              {/* Note Content */}
              <div
                className="text-sm leading-relaxed whitespace-pre-wrap pr-16 mb-3"
                style={{ color: 'var(--text-primary)' }}
              >
                {note.content.length > 200
                  ? note.content.slice(0, 200) + '...'
                  : note.content}
              </div>

              {/* Timestamp */}
              <p
                className="text-[10px] font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                {formatDate(note.updated_at || note.created_at)}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {notes.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20"
        >
          <span className="text-5xl mb-4">📝</span>
          <p
            className="text-base font-semibold"
            style={{ color: 'var(--text-secondary)' }}
          >
            No notes yet. Start writing!
          </p>
        </motion.div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={showForm || !!editingNote}
        onClose={closeModal}
        title={editingNote ? 'Edit Note' : 'New Note'}
      >
        <form
          onSubmit={editingNote ? handleUpdate : handleCreate}
          className="space-y-4"
        >
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your note here..."
            rows={8}
            required
            className="w-full px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 resize-none leading-relaxed"
            style={{
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
            }}
            autoFocus
          />
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50"
            style={{ background: 'var(--accent-gradient)' }}
          >
            {submitting
              ? 'Saving...'
              : editingNote
              ? 'Update Note'
              : 'Create Note'}
          </motion.button>
        </form>
      </Modal>
    </div>
  );
}
