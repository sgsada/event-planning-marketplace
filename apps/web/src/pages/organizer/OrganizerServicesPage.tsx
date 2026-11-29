
import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

import {
  createOrganizerService,
  getMyOrganizerServices,
  updateOrganizerService,
  deleteOrganizerService,
  type OrganizerService,
  type OrganizerServicePayload,
  type ServiceCategory,
  type PricingType,
} from '../../services/organizer-service.service';

const initialForm: OrganizerServicePayload = {
  serviceName: '',
  category: 'decoration',
  description: '',
  pricingType: 'custom-quote',
  isActive: true,
};

function OrganizerServicesPage() {
  const [services, setServices] = useState<OrganizerService[]>([]);

  const [formData, setFormData] =
    useState<OrganizerServicePayload>(initialForm);

  const [editingServiceId, setEditingServiceId] = useState<string | null>(
    null,
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load organizer services
  const loadServices = async () => {
    try {
      setLoading(true);

      const data = await getMyOrganizerServices();
      setServices(data);
    } catch {
      setError('Unable to load your services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadServices();
  }, []);

  // Handle form changes
  const handleChange = (
    field: keyof OrganizerServicePayload,
    value: string,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData(initialForm);
    setEditingServiceId(null);
  };

  // Open add service modal
  const handleOpenAddModal = () => {
    resetForm();
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    if (saving) return;

    setModalOpen(false);
    resetForm();
    setError('');
  };

  // Open edit service modal
  const handleEdit = (service: OrganizerService) => {
    setError('');
    setSuccess('');

    setEditingServiceId(service._id);

    setFormData({
      serviceName: service.serviceName,
      category: service.category,
      description: service.description,
      pricingType: service.pricingType,
      price: service.price,
      images: service.images || [],
      isActive: service.isActive,
    });

    setModalOpen(true);
  };

  // Add or update service
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (
      formData.pricingType !== 'custom-quote' &&
      (
        formData.price === undefined ||
        !Number.isFinite(formData.price) ||
        formData.price < 0
      )
    ) {
      setError('Please enter a valid service price.');
      return;
    }

    setSaving(true);

    try {
      const payload: OrganizerServicePayload = {
        serviceName: formData.serviceName.trim(),
        category: formData.category,
        description: formData.description.trim(),
        pricingType: formData.pricingType,
        isActive: formData.isActive ?? true,
        images: formData.images ?? [],
      };

      if (formData.pricingType !== 'custom-quote') {
        payload.price = Number(formData.price);
      }

      if (editingServiceId) {
        await updateOrganizerService(editingServiceId, payload);
        setSuccess('Service updated successfully.');
      } else {
        await createOrganizerService(payload);
        setSuccess('Service added successfully.');
      }

      setModalOpen(false);
      resetForm();

      await loadServices();
    } catch {
      setError(
        editingServiceId
          ? 'Unable to update the service. Please check your details.'
          : 'Unable to save the service. Please check your details.',
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete service
  const handleDelete = async (serviceId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this service?',
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      await deleteOrganizerService(serviceId);

      setServices((previous) =>
        previous.filter((service) => service._id !== serviceId),
      );

      if (editingServiceId === serviceId) {
        resetForm();
        setModalOpen(false);
      }

      setSuccess('Service deleted successfully.');
    } catch {
      setError('Unable to delete this service.');
    }
  };

  // Format service price
  const formatPrice = (service: OrganizerService) => {
    if (service.pricingType === 'custom-quote') {
      return 'Contact for pricing';
    }

    const amount = `₹${service.price?.toLocaleString('en-IN')}`;

    return service.pricingType === 'starting-from'
      ? `Starting from ${amount}`
      : amount;
  };

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{ mb: 3 }}>
        <Typography
          component="h1"
          variant="h4"
          sx={{ fontWeight: 700 }}
          gutterBottom
        >
          My Services
        </Typography>

        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Add and manage the birthday party services offered by your business.
        </Typography>

        <Button
          variant="contained"
          size="small"
          onClick={handleOpenAddModal}
          sx={{
            borderRadius: 2,
            px: 2,
            py: 0.8,
            width: 'fit-content',
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          + Add New Service
        </Button>
      </Box>

      {/* Success and Error Messages */}
      {error && !modalOpen && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      {/* Add / Edit Service Modal */}
      <Dialog
        open={modalOpen}
        onClose={handleCloseModal}
        fullWidth
        maxWidth="sm"
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, pr: 7 }}>
          {editingServiceId ? 'Edit Service' : 'Add New Service'}

          <IconButton
            aria-label="Close"
            onClick={handleCloseModal}
            disabled={saving}
            sx={{
              position: 'absolute',
              right: 12,
              top: 12,
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box
            component="form"
            id="service-form"
            onSubmit={handleSubmit}
          >
            <Stack spacing={2.5} sx={{ pt: 1 }}>

              {/* Service Name */}
              <TextField
                label="Service Name"
                placeholder="Example: Superhero Birthday Decoration"
                value={formData.serviceName}
                onChange={(event) =>
                  handleChange('serviceName', event.target.value)
                }
                required
                fullWidth
              />

              {/* Service Category */}
              <TextField
                select
                label="Service Category"
                value={formData.category}
                onChange={(event) =>
                  handleChange(
                    'category',
                    event.target.value as ServiceCategory,
                  )
                }
                fullWidth
              >
                <MenuItem value="decoration">Decoration</MenuItem>
                <MenuItem value="catering">Catering</MenuItem>
                <MenuItem value="photography">Photography</MenuItem>
                <MenuItem value="entertainment">Entertainment</MenuItem>
                <MenuItem value="complete-planning">
                  Complete Event Planning
                </MenuItem>
              </TextField>

              {/* Service Description */}
              <TextField
                label="Service Description"
                placeholder="Describe what is included in this service..."
                value={formData.description}
                onChange={(event) =>
                  handleChange('description', event.target.value)
                }
                multiline
                rows={4}
                required
                fullWidth
              />

              {/* Pricing Type */}
              <TextField
                select
                label="Pricing Type"
                value={formData.pricingType}
                onChange={(event) =>
                  setFormData((previous) => ({
                    ...previous,
                    pricingType: event.target.value as PricingType,
                    price:
                      event.target.value === 'custom-quote'
                        ? undefined
                        : previous.price,
                  }))
                }
                fullWidth
              >
                <MenuItem value="fixed">Fixed Price</MenuItem>
                <MenuItem value="starting-from">Starting From</MenuItem>
                <MenuItem value="custom-quote">Custom Quote</MenuItem>
              </TextField>

              {/* Price */}
              {formData.pricingType !== 'custom-quote' && (
                <TextField
                  label={
                    formData.pricingType === 'fixed'
                      ? 'Service Price (₹)'
                      : 'Starting Price (₹)'
                  }
                  type="number"
                  value={formData.price ?? ''}
                  onChange={(event) =>
                    setFormData((previous) => ({
                      ...previous,
                      price:
                        event.target.value === ''
                          ? undefined
                          : Number(event.target.value),
                    }))
                  }
                  slotProps={{
                    htmlInput: { min: 0 },
                  }}
                  required
                  fullWidth
                />
              )}

              {/* Active / Inactive - Edit Only */}
              {editingServiceId && (
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.isActive ?? true}
                      onChange={(event) =>
                        setFormData((previous) => ({
                          ...previous,
                          isActive: event.target.checked,
                        }))
                      }
                    />
                  }
                  label={
                    formData.isActive
                      ? 'Service Active'
                      : 'Service Inactive'
                  }
                />
              )}

            </Stack>
          </Box>
        </DialogContent>

        {/* Modal Footer */}
        <DialogActions sx={{ p: 2.5 }}>
          <Button
            variant="outlined"
            color="inherit"
            onClick={handleCloseModal}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="service-form"
            variant="contained"
            disabled={saving}
            sx={{
              minWidth: 120,
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            {saving
              ? 'Saving...'
              : editingServiceId
                ? 'Update Service'
                : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* My Listed Services */}
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, mb: 2 }}
      >
        My Listed Services
      </Typography>

      {loading ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            py: 4,
          }}
        >
          <CircularProgress />
        </Box>
      ) : services.length === 0 ? (
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ py: 5, textAlign: 'center' }}>
            <Typography variant="h6">
              No services added yet
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Click Add New Service to add your first birthday party service.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={2}>
          {services.map((service) => (
            <Card key={service._id} sx={{ borderRadius: 3 }}>
              <CardContent>
                <Stack
                  direction="column"
                  spacing={2}
                  sx={{
                    flexDirection: {
                      xs: 'column',
                      sm: 'row',
                    },
                    justifyContent: 'space-between',
                    alignItems: {
                      xs: 'flex-start',
                      sm: 'center',
                    },
                  }}
                >
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 700 }}
                    >
                      {service.serviceName}
                    </Typography>

                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                      {service.description}
                    </Typography>

                    <Typography sx={{ mt: 1, fontWeight: 600 }}>
                      {formatPrice(service)}
                    </Typography>

                    <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                      <Chip
                        size="small"
                        label={service.category.replace('-', ' ')}
                      />

                      <Chip
                        size="small"
                        color={service.isActive ? 'success' : 'default'}
                        label={service.isActive ? 'Active' : 'Inactive'}
                      />
                    </Stack>
                  </Box>

                  <Stack direction="row" spacing={1}>
                    <Button
                      variant="outlined"
                      onClick={() => handleEdit(service)}
                    >
                      Edit
                    </Button>

                    <Button
                      color="error"
                      variant="outlined"
                      onClick={() => void handleDelete(service._id)}
                    >
                      Delete
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
}

export default OrganizerServicesPage;
