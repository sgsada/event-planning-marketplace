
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
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material';

import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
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
  type DecorationPackageItem,
} from '../../services/organizer-gallery.service';

const categories = [
  { value: 'decoration', label: 'Decoration' },
  { value: 'birthday-theme', label: 'Birthday Theme' },
  { value: 'balloon-decoration', label: 'Balloon Decoration' },
  { value: 'stage-decoration', label: 'Stage Decoration' },
  { value: 'other', label: 'Other' },
];

const occasions = [
  { value: 'birthday', label: 'Birthday' },
  { value: 'wedding', label: 'Wedding' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'anniversary', label: 'Anniversary' },
  { value: 'baby-shower', label: 'Baby Shower' },
  { value: 'graduation', label: 'Graduation' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'other', label: 'Other' },
] as const;

type GalleryOccasion = (typeof occasions)[number]['value'];
type GalleryCategory = CreateGalleryInput['category'];

const occasionThemes: Record<
  GalleryOccasion,
  { value: string; label: string }[]
> = {
  birthday: [
    { value: 'superhero', label: 'Superhero' },
    { value: 'space adventure', label: 'Space Adventure' },
    { value: 'princess', label: 'Princess' },
    { value: 'jungle safari', label: 'Jungle Safari' },
    { value: 'unicorn', label: 'Unicorn' },
    { value: 'dinosaur', label: 'Dinosaur' },
    { value: 'cars & racing', label: 'Cars & Racing' },
    { value: 'under the sea', label: 'Under the Sea' },
  ],
  wedding: [
    { value: 'floral', label: 'Floral' },
    { value: 'royal', label: 'Royal' },
    { value: 'traditional', label: 'Traditional' },
    { value: 'modern', label: 'Modern' },
    { value: 'luxury', label: 'Luxury' },
    { value: 'rustic', label: 'Rustic' },
    { value: 'pastel', label: 'Pastel' },
    { value: 'garden', label: 'Garden' },
  ],
  engagement: [
    { value: 'romantic', label: 'Romantic' },
    { value: 'floral', label: 'Floral' },
    { value: 'elegant', label: 'Elegant' },
    { value: 'royal', label: 'Royal' },
    { value: 'minimalist', label: 'Minimalist' },
  ],
  anniversary: [
    { value: 'romantic', label: 'Romantic' },
    { value: 'golden', label: 'Golden' },
    { value: 'silver', label: 'Silver' },
    { value: 'floral', label: 'Floral' },
    { value: 'elegant', label: 'Elegant' },
  ],
  'baby-shower': [
    { value: 'teddy bear', label: 'Teddy Bear' },
    { value: 'pastel', label: 'Pastel' },
    { value: 'jungle', label: 'Jungle' },
    { value: 'prince', label: 'Prince' },
    { value: 'princess', label: 'Princess' },
    { value: 'floral', label: 'Floral' },
  ],
  graduation: [
    { value: 'classic', label: 'Classic' },
    { value: 'black & gold', label: 'Black & Gold' },
    { value: 'school colors', label: 'School Colors' },
    { value: 'modern', label: 'Modern' },
  ],
  corporate: [
    { value: 'product launch', label: 'Product Launch' },
    { value: 'conference', label: 'Conference' },
    { value: 'gala', label: 'Gala' },
    { value: 'awards', label: 'Awards' },
    { value: 'festive', label: 'Festive' },
    { value: 'brand colors', label: 'Brand Colors' },
  ],
  other: [
    { value: 'floral', label: 'Floral' },
    { value: 'elegant', label: 'Elegant' },
    { value: 'custom', label: 'Custom' },
    { value: 'festive', label: 'Festive' },
  ],
};

const createEmptyPackageItem = (): DecorationPackageItem => ({
  itemName: '',
  quantity: 1,
  unit: 'piece',
  unitPrice: 0,
  isIncluded: true,
  isRemovable: true,
  isQuantityEditable: false,
  minQuantity: 1,
  maxQuantity: 1,
});

const getOccasionLabel = (occasion: string) =>
  occasions.find((item) => item.value === occasion)?.label || occasion;

const getThemeLabel = (occasion: string, theme: string) => {
  const themes = occasionThemes[occasion as GalleryOccasion] || [];
  return themes.find((item) => item.value === theme)?.label || theme;
};

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString('en-IN')}`;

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

  const [occasion, setOccasion] =
    useState<GalleryOccasion>('birthday');

  const [theme, setTheme] = useState('');
  const [characterName, setCharacterName] = useState('');
  const [birthdayNumber, setBirthdayNumber] = useState('');

  const [packageItems, setPackageItems] = useState<
    DecorationPackageItem[]
  >([createEmptyPackageItem()]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const availableThemes = occasionThemes[occasion];

  const packagePrice = packageItems.reduce(
    (total, item) =>
      total +
      (item.isIncluded ? item.quantity * item.unitPrice : 0),
    0,
  );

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
    setOccasion('birthday');
    setTheme('');
    setCharacterName('');
    setBirthdayNumber('');
    setPackageItems([createEmptyPackageItem()]);
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const updatePackageItem = (
    index: number,
    updates: Partial<DecorationPackageItem>,
  ) => {
    setPackageItems((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...updates } : item,
      ),
    );
  };

  const addPackageItem = () => {
    setPackageItems((previous) => [
      ...previous,
      createEmptyPackageItem(),
    ]);
  };

  const removePackageItem = (index: number) => {
    setPackageItems((previous) =>
      previous.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const validatePackage = (): boolean => {
    if (packageItems.length === 0) {
      setError('Add at least one service to the package');
      return false;
    }

    for (const item of packageItems) {
      if (!item.itemName.trim()) {
        setError('Enter a name for every service');
        return false;
      }

      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        setError('Service quantity must be at least 1');
        return false;
      }

      if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
        setError('Enter a valid price per unit for every service');
        return false;
      }

      if (
        !Number.isInteger(item.minQuantity) ||
        item.minQuantity < 1 ||
        item.quantity < item.minQuantity
      ) {
        setError('Service quantity cannot be below its minimum');
        return false;
      }

      if (
        item.maxQuantity !== undefined &&
        (
          !Number.isInteger(item.maxQuantity) ||
          item.maxQuantity < item.minQuantity ||
          item.quantity > item.maxQuantity
        )
      ) {
        setError('Check the maximum quantity for each service');
        return false;
      }

      if (
        !item.isQuantityEditable &&
        item.maxQuantity !== undefined &&
        item.maxQuantity !== item.minQuantity
      ) {
        setError(
          'For fixed quantities, minimum and maximum quantities must match',
        );
        return false;
      }
    }

    if (packagePrice <= 0) {
      setError(
        'The included package services must have a price greater than ₹0',
      );
      return false;
    }

    return true;
  };

  const getPackagePayload = () => ({
    characterName: characterName.trim() || undefined,
    birthdayNumber:
      birthdayNumber.trim() === ''
        ? undefined
        : Number(birthdayNumber),
    packagePrice,
    packageItems,
  });

  const validateBirthdayNumber = (): boolean => {
    if (
      birthdayNumber.trim() !== '' &&
      (
        !Number.isInteger(Number(birthdayNumber)) ||
        Number(birthdayNumber) < 0 ||
        Number(birthdayNumber) > 120
      )
    ) {
      setError('Birthday number must be between 0 and 120');
      return false;
    }

    return true;
  };

  const handleUpload = async () => {
    if (!title.trim() || !selectedFile) {
      setError('Please enter a title and select a file');
      return;
    }

    if (!theme) {
      setError('Please select a theme');
      return;
    }

    if (!validateBirthdayNumber()) return;
    if (!validatePackage()) return;

    try {
      setUploading(true);
      setError('');
      setSuccess('');

      await uploadOrganizerGalleryItem({
        title: title.trim(),
        description: description.trim(),
        category,
        occasion,
        theme,
        ...getPackagePayload(),
        file: selectedFile,
      });

      setUploadOpen(false);
      resetForm();

      setSuccess('Gallery package uploaded successfully');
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
    const itemOccasion = occasions.some(
      (entry) => entry.value === item.occasion,
    )
      ? item.occasion
      : 'birthday';

    setEditingItem(item);
    setTitle(item.title);
    setDescription(item.description || '');
    setCategory(item.category);
    setOccasion(itemOccasion as GalleryOccasion);
    setTheme(item.theme || '');

    setCharacterName(item.characterName || '');
    setBirthdayNumber(
      item.birthdayNumber !== undefined
        ? String(item.birthdayNumber)
        : '',
    );

    setPackageItems(
      item.packageItems?.length
        ? item.packageItems.map((packageItem) => ({
            ...packageItem,
          }))
        : [createEmptyPackageItem()],
    );

    setEditOpen(true);
    setError('');
  };

  const handleUpdate = async () => {
    if (!editingItem || !title.trim()) {
      setError('Title is required');
      return;
    }

    if (!theme) {
      setError('Please select a theme');
      return;
    }

    if (!validateBirthdayNumber()) return;
    if (!validatePackage()) return;

    try {
      setSaving(true);
      setError('');

      await updateOrganizerGalleryItem(editingItem._id, {
        title: title.trim(),
        description: description.trim(),
        category,
        occasion,
        theme,
        ...getPackagePayload(),
      });

      setEditOpen(false);
      setEditingItem(null);

      setSuccess('Gallery package updated successfully');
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

  const renderOccasionSelect = () => (
    <FormControl fullWidth sx={{ mt: 2 }} required>
      <InputLabel id="gallery-occasion-label">Occasion</InputLabel>

      <Select
        labelId="gallery-occasion-label"
        value={occasion}
        label="Occasion"
        onChange={(event) => {
          setOccasion(event.target.value as GalleryOccasion);
          setTheme('');
        }}
      >
        {occasions.map((item) => (
          <MenuItem key={item.value} value={item.value}>
            {item.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  const renderThemeSelect = () => (
    <FormControl fullWidth sx={{ mt: 2 }} required>
      <InputLabel id="gallery-theme-label">Theme</InputLabel>

      <Select
        labelId="gallery-theme-label"
        value={theme}
        label="Theme"
        onChange={(event) => setTheme(event.target.value)}
      >
        {availableThemes.map((item) => (
          <MenuItem key={item.value} value={item.value}>
            {item.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  const renderPackageFields = () => (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
        Package Services
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mb: 2 }}
      >
        Add the services included in this decoration package and configure their prices and quantities.
      </Typography>

      <TextField
        fullWidth
        label="Character Name"
        placeholder="Example: Spider-Man, Mickey Mouse"
        value={characterName}
        onChange={(event) => setCharacterName(event.target.value)}
        sx={{ mb: 2 }}
      />

      {occasion === 'birthday' && (
        <TextField
          fullWidth
          type="number"
          label="Birthday Number / Age"
          value={birthdayNumber}
          onChange={(event) => setBirthdayNumber(event.target.value)}
          slotProps={{
            htmlInput: {
              min: 0,
              max: 120,
              step: 1,
            },
          }}
          sx={{ mb: 2 }}
        />
      )}

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          flexWrap: 'wrap',
          mb: 2,
        }}
      >
        <Box>
          <Typography sx={{ fontWeight: 700 }}>
            Services Included in Package
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Add balloons, birthday name plates, props and other services.
          </Typography>
        </Box>

        <Button
          size="small"
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={addPackageItem}
        >
          Add Service
        </Button>
      </Box>

      {packageItems.map((item, index) => (
        <Card
          key={index}
          variant="outlined"
          sx={{ mb: 2, borderRadius: 2 }}
        >
          <CardContent>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <Typography sx={{ fontWeight: 700 }}>
                Service {index + 1}
              </Typography>

              <IconButton
                color="error"
                size="small"
                disabled={packageItems.length === 1}
                onClick={() => removePackageItem(index)}
              >
                <DeleteIcon />
              </IconButton>
            </Box>

            <TextField
              fullWidth
              label="Service Name"
              placeholder="Example: Balloons, Birthday Name Plate, LED Lights"
              value={item.itemName}
              onChange={(event) =>
                updatePackageItem(index, {
                  itemName: event.target.value,
                })
              }
              sx={{ mb: 2 }}
              required
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                },
                gap: 2,
              }}
            >
              <TextField
                fullWidth
                type="number"
                label="Default Quantity"
                value={item.quantity}
                onChange={(event) =>
                  updatePackageItem(index, {
                    quantity: Number(event.target.value),
                  })
                }
                slotProps={{
                  htmlInput: {
                    min: 1,
                    step: 1,
                  },
                }}
              />

              <TextField
                fullWidth
                label="Unit"
                placeholder="piece, balloon, set"
                value={item.unit}
                onChange={(event) =>
                  updatePackageItem(index, {
                    unit: event.target.value,
                  })
                }
              />

              <TextField
                fullWidth
                type="number"
                label="Price Per Unit (₹)"
                value={item.unitPrice}
                onChange={(event) =>
                  updatePackageItem(index, {
                    unitPrice: Number(event.target.value),
                  })
                }
                slotProps={{
                  htmlInput: {
                    min: 0,
                    step: 0.01,
                  },
                }}
              />

              <TextField
                fullWidth
                type="number"
                label="Minimum Quantity"
                value={item.minQuantity}
                onChange={(event) =>
                  updatePackageItem(index, {
                    minQuantity: Number(event.target.value),
                  })
                }
                slotProps={{
                  htmlInput: {
                    min: 1,
                    step: 1,
                  },
                }}
              />

              <TextField
                fullWidth
                type="number"
                label="Maximum Quantity"
                value={item.maxQuantity ?? ''}
                placeholder="No maximum"
                onChange={(event) =>
                  updatePackageItem(index, {
                    maxQuantity:
                      event.target.value.trim() === ''
                        ? undefined
                        : Number(event.target.value),
                  })
                }
                slotProps={{
                  htmlInput: {
                    min: 1,
                    step: 1,
                  },
                }}
              />
            </Box>

            <Box sx={{ mt: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={item.isIncluded}
                    onChange={(event) =>
                      updatePackageItem(index, {
                        isIncluded: event.target.checked,
                      })
                    }
                  />
                }
                label="Included in default package"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={item.isRemovable}
                    onChange={(event) =>
                      updatePackageItem(index, {
                        isRemovable: event.target.checked,
                      })
                    }
                  />
                }
                label="Customer can remove or add this service"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={item.isQuantityEditable}
                    onChange={(event) => {
                      const editable = event.target.checked;

                      updatePackageItem(index, {
                        isQuantityEditable: editable,
                        ...(!editable
                          ? {
                              minQuantity: item.quantity,
                              maxQuantity: item.quantity,
                            }
                          : {
                              minQuantity: 1,
                              maxQuantity: undefined,
                            }),
                      });
                    }}
                  />
                }
                label="Customer can change quantity"
              />
            </Box>

            <Box
              sx={{
                mt: 1,
                p: 1.5,
                borderRadius: 1,
                bgcolor: 'action.hover',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 1,
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Default service total
              </Typography>

              <Typography sx={{ fontWeight: 700 }}>
                {formatCurrency(item.quantity * item.unitPrice)}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      ))}

      <Card
        variant="outlined"
        sx={{
          mt: 2,
          borderColor: 'primary.main',
          bgcolor: 'action.hover',
        }}
      >
        <CardContent
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Box>
            <Typography sx={{ fontWeight: 700 }}>
              Default Package Price
            </Typography>

            <Typography variant="caption" color="text.secondary">
              Total of all services included by default
            </Typography>
          </Box>

          <Typography
            variant="h5"
            sx={{ fontWeight: 800, color: 'primary.main' }}
          >
            {formatCurrency(packagePrice)}
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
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
            Showcase your decorations, themes and priced packages for every occasion.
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
          Add Package
        </Button>
      </Box>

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
              Upload your first priced decoration package.
            </Box>

            <Button
              variant="contained"
              onClick={() => {
                resetForm();
                setError('');
                setUploadOpen(true);
              }}
            >
              Add Package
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
                    flexWrap: 'wrap',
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

                <Box
                  sx={{
                    display: 'flex',
                    gap: 0.75,
                    flexWrap: 'wrap',
                    mb: 1,
                  }}
                >
                  <Chip
                    size="small"
                    color="secondary"
                    variant="outlined"
                    label={getOccasionLabel(item.occasion)}
                  />

                  <Chip
                    size="small"
                    color="primary"
                    variant="outlined"
                    label={getThemeLabel(item.occasion, item.theme)}
                  />
                </Box>

                <Typography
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
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    mt: 0.5,
                    mb: 1,
                    minHeight: 40,
                    overflow: 'hidden',
                  }}
                >
                  {item.description || 'No description'}
                </Typography>

                <Typography
                  sx={{
                    fontSize: 20,
                    fontWeight: 800,
                    color: 'primary.main',
                    mb: 1,
                  }}
                >
                  {formatCurrency(item.packagePrice || 0)}
                </Typography>

                <Typography
                  component="div"
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block' }}
                >
                  {item.packageItems?.length || 0} package services
                </Typography>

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
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <Dialog
        open={uploadOpen}
        onClose={() => {
          if (!uploading) setUploadOpen(false);
        }}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Add Decoration Package</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            label="Package Title"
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
          {renderOccasionSelect()}
          {renderThemeSelect()}
          {renderPackageFields()}

          <Box sx={{ mt: 3 }}>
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
            disabled={
              uploading ||
              !selectedFile ||
              !title.trim() ||
              !theme
            }
          >
            {uploading ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              'Upload Package'
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={editOpen}
        onClose={() => {
          if (!saving) setEditOpen(false);
        }}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Edit Decoration Package</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            label="Package Title"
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
          {renderOccasionSelect()}
          {renderThemeSelect()}
          {renderPackageFields()}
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
