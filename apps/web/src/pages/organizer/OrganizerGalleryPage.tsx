
import { useEffect, useRef, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
} from '@mui/material';

import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import StarIcon from '@mui/icons-material/Star';
import VideocamIcon from '@mui/icons-material/Videocam';

import {
  getOrganizerGallery,
  uploadOrganizerGalleryItem,
  updateOrganizerGalleryItem,
  deleteOrganizerGalleryItem,
  type OrganizerGalleryItem,
  type CreateGalleryInput,
} from '../../services/organizer-gallery.service';

const categories = [
  { value: 'decoration', label: 'Decoration' },
  { value: 'birthday-theme', label: 'Birthday Theme' },
  { value: 'balloon-decoration', label: 'Balloon Decoration' },
  { value: 'stage-decoration', label: 'Stage Decoration' },
  { value: 'other', label: 'Other' },
];

const birthdayThemes = [
  { value: 'superhero', label: 'Superhero' },
  { value: 'space adventure', label: 'Space Adventure' },
  { value: 'princess', label: 'Princess' },
  { value: 'jungle safari', label: 'Jungle Safari' },
  { value: 'unicorn', label: 'Unicorn' },
  { value: 'dinosaur', label: 'Dinosaur' },
  { value: 'cars & racing', label: 'Cars & Racing' },
  { value: 'under the sea', label: 'Under the Sea' },
];

type GalleryCategory = CreateGalleryInput['category'];

const OrganizerGalleryPage = () => {
  const [gallery, setGallery] = useState<OrganizerGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [uploadOpen, setUploadOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [editingItem, setEditingItem] =
    useState<OrganizerGalleryItem | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] =
    useState<GalleryCategory>('decoration');
  const [theme, setTheme] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadGallery = async () => {
    try {
      setLoading(true);
      setError('');

      const result = await getOrganizerGallery();
      setGallery(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load gallery',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadGallery();
  }, []);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('decoration');
    setTheme('');
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (!title.trim() || !selectedFile) {
      setError('Please enter a title and select a file');
      return;
    }

    if (!theme) {
      setError('Please select a birthday theme');
      return;
    }

    try {
      setUploading(true);
      setError('');
      setSuccess('');

      await uploadOrganizerGalleryItem({
        title: title.trim(),
        description: description.trim(),
        category,
        theme,
        file: selectedFile,
      });

      setUploadOpen(false);
      resetForm();

      setSuccess('Gallery item uploaded successfully');
      await loadGallery();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Upload failed',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleEditOpen = (item: OrganizerGalleryItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setDescription(item.description || '');
    setCategory(item.category);
    setTheme(item.theme || '');
    setEditOpen(true);
    setError('');
  };

  const handleUpdate = async () => {
    if (!editingItem || !title.trim()) {
      setError('Title is required');
      return;
    }

    if (!theme) {
      setError('Please select a birthday theme');
      return;
    }

    try {
      setSaving(true);
      setError('');

      await updateOrganizerGalleryItem(editingItem._id, {
        title: title.trim(),
        description: description.trim(),
        category,
        theme,
      });

      setEditOpen(false);
      setEditingItem(null);

      setSuccess('Gallery item updated successfully');
      await loadGallery();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Update failed',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: OrganizerGalleryItem) => {
    try {
      setError('');

      await updateOrganizerGalleryItem(item._id, {
        isActive: !item.isActive,
      });

      setGallery((previous) =>
        previous.map((current) =>
          current._id === item._id
            ? { ...current, isActive: !item.isActive }
            : current,
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Status update failed',
      );
    }
  };

  const handleSetCover = async (item: OrganizerGalleryItem) => {
    if (item.mediaType !== 'image') return;

    try {
      setError('');

      await updateOrganizerGalleryItem(item._id, {
        isCover: true,
      });

      setGallery((previous) =>
        previous.map((current) => ({
          ...current,
          isCover: current._id === item._id,
        })),
      );

      setSuccess('Cover image updated');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not set cover',
      );
    }
  };

  const handleDelete = async (item: OrganizerGalleryItem) => {
    const confirmed = window.confirm(
      `Delete "${item.title}" from your gallery?`,
    );

    if (!confirmed) return;

    try {
      setError('');

      await deleteOrganizerGalleryItem(item._id);

      setGallery((previous) =>
        previous.filter((current) => current._id !== item._id),
      );

      setSuccess('Gallery item deleted successfully');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Delete failed',
      );
    }
  };

  const renderCategorySelect = () => (
    <FormControl fullWidth sx={{ mt: 2 }}>
      <InputLabel id="gallery-category-label">Category</InputLabel>

      <Select
        labelId="gallery-category-label"
        value={category}
        label="Category"
        onChange={(event) =>
          setCategory(event.target.value as GalleryCategory)
        }
      >
        {categories.map((item) => (
          <MenuItem key={item.value} value={item.value}>
            {item.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  const renderThemeSelect = () => (
    <FormControl fullWidth sx={{ mt: 2 }} required>
      <InputLabel id="gallery-theme-label">Birthday Theme</InputLabel>

      <Select
        labelId="gallery-theme-label"
        value={theme}
        label="Birthday Theme"
        onChange={(event) => setTheme(event.target.value)}
      >
        {birthdayThemes.map((item) => (
          <MenuItem key={item.value} value={item.value}>
            {item.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Header */}

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Box
            component="h1"
            sx={{ fontSize: 28, fontWeight: 700, m: 0 }}
          >
            My Gallery
          </Box>

          <Box
            component="p"
            sx={{ color: 'text.secondary', mt: 0.5, mb: 0 }}
          >
            Showcase your birthday decorations, themes and event work.
          </Box>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddPhotoAlternateIcon />}
          onClick={() => {
            resetForm();
            setError('');
            setUploadOpen(true);
          }}
        >
          Add Media
        </Button>
      </Box>

      {/* Alerts */}

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccess('')}
        >
          {success}
        </Alert>
      )}

      {/* Statistics */}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(3, 1fr)',
          },
          gap: 2,
          mb: 3,
        }}
      >
        <Card variant="outlined">
          <CardContent>
            <Box sx={{ color: 'text.secondary' }}>Total items</Box>
            <Box sx={{ fontSize: 28, fontWeight: 700 }}>
              {gallery.length}
            </Box>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Box sx={{ color: 'text.secondary' }}>Active items</Box>
            <Box sx={{ fontSize: 28, fontWeight: 700 }}>
              {gallery.filter((item) => item.isActive).length}
            </Box>
          </CardContent>
        </Card>

        <Card variant="outlined">
          <CardContent>
            <Box sx={{ color: 'text.secondary' }}>Videos</Box>
            <Box sx={{ fontSize: 28, fontWeight: 700 }}>
              {gallery.filter((item) => item.mediaType === 'video').length}
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Gallery */}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : gallery.length === 0 ? (
        <Card variant="outlined">
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <AddPhotoAlternateIcon
              sx={{ fontSize: 55, color: 'text.secondary', mb: 1 }}
            />

            <Box component="h3" sx={{ m: 0, fontSize: 20 }}>
              Your gallery is empty
            </Box>

            <Box
              component="p"
              sx={{ color: 'text.secondary', mb: 2 }}
            >
              Upload your first decoration photo or event video.
            </Box>

            <Button
              variant="contained"
              onClick={() => {
                resetForm();
                setUploadOpen(true);
              }}
            >
              Upload Media
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
            gap: 3,
          }}
        >
          {gallery.map((item) => (
            <Card
              key={item._id}
              variant="outlined"
              sx={{ overflow: 'hidden', borderRadius: 2 }}
            >
              {item.mediaType === 'video' ? (
                <Box
                  component="video"
                  src={item.mediaUrl}
                  poster={item.thumbnailUrl}
                  controls
                  sx={{
                    width: '100%',
                    height: 200,
                    objectFit: 'cover',
                    display: 'block',
                    bgcolor: 'black',
                  }}
                />
              ) : (
                <CardMedia
                  component="img"
                  image={item.mediaUrl}
                  alt={item.title}
                  sx={{ height: 200, objectFit: 'cover' }}
                />
              )}

              <CardContent>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1,
                    mb: 1,
                  }}
                >
                  <Chip
                    size="small"
                    label={
                      categories.find(
                        (cat) => cat.value === item.category,
                      )?.label || item.category
                    }
                  />

                  {item.isCover && (
                    <Chip
                      size="small"
                      color="warning"
                      icon={<StarIcon />}
                      label="Cover"
                    />
                  )}
                </Box>

                <Chip
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ mb: 1 }}
                  label={
                    birthdayThemes.find(
                      (t) => t.value === item.theme,
                    )?.label || item.theme || 'No theme selected'
                  }
                />

                <Box
                  component="h3"
                  sx={{
                    fontSize: 18,
                    fontWeight: 600,
                    m: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.title}
                </Box>

                <Box
                  component="p"
                  sx={{
                    fontSize: 14,
                    color: 'text.secondary',
                    mt: 0.5,
                    mb: 1,
                    minHeight: 40,
                    overflow: 'hidden',
                  }}
                >
                  {item.description || 'No description'}
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                    }}
                  >
                    {item.mediaType === 'video' && (
                      <VideocamIcon fontSize="small" />
                    )}

                    <Box component="span" sx={{ fontSize: 12 }}>
                      {item.mediaType}
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                    }}
                  >
                    <Box component="span" sx={{ fontSize: 12 }}>
                      Active
                    </Box>

                    <Switch
                      size="small"
                      checked={item.isActive}
                      onChange={() => void handleToggleActive(item)}
                    />
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 0.5,
                    mt: 1,
                  }}
                >
                  <Button
                    size="small"
                    startIcon={<EditOutlinedIcon />}
                    onClick={() => handleEditOpen(item)}
                  >
                    Edit
                  </Button>

                  {item.mediaType === 'image' && !item.isCover && (
                    <Button
                      size="small"
                      onClick={() => void handleSetCover(item)}
                    >
                      Set cover
                    </Button>
                  )}

                  <IconButton
                    color="error"
                    size="small"
                    onClick={() => void handleDelete(item)}
                  >
                    <DeleteOutlineIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {/* Upload Dialog */}

      <Dialog
        open={uploadOpen}
        onClose={() => {
          if (!uploading) setUploadOpen(false);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Upload Gallery Media</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            label="Title"
            margin="normal"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />

          <TextField
            fullWidth
            label="Description"
            margin="normal"
            multiline
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          {renderCategorySelect()}

          {renderThemeSelect()}

          <Box sx={{ mt: 2 }}>
            <Button
              variant="outlined"
              component="label"
              fullWidth
              startIcon={<AddPhotoAlternateIcon />}
            >
              Choose Image or Video

              <input
                ref={fileInputRef}
                hidden
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                onChange={(event) =>
                  setSelectedFile(event.target.files?.[0] || null)
                }
              />
            </Button>

            {selectedFile && (
              <Box sx={{ mt: 1, fontSize: 14 }}>
                Selected: {selectedFile.name}
              </Box>
            )}
          </Box>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setUploadOpen(false)}
            disabled={uploading}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={() => void handleUpload()}
            disabled={uploading || !selectedFile || !title.trim() || !theme}
          >
            {uploading ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              'Upload'
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}

      <Dialog
        open={editOpen}
        onClose={() => {
          if (!saving) setEditOpen(false);
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit Gallery Item</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            label="Title"
            margin="normal"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />

          <TextField
            fullWidth
            label="Description"
            margin="normal"
            multiline
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          {renderCategorySelect()}

          {renderThemeSelect()}
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setEditOpen(false)}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={() => void handleUpdate()}
            disabled={saving || !title.trim() || !theme}
          >
            {saving ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              'Save Changes'
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OrganizerGalleryPage;
