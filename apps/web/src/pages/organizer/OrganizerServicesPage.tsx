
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
import DeleteIcon from '@mui/icons-material/Delete';

import {
  createOrganizerService,
  getMyOrganizerServices,
  updateOrganizerService,
  deleteOrganizerService,
  type OrganizerService,
  type OrganizerServicePayload,
  type ServiceCategory,
} from '../../services/organizer-service.service';

interface ServiceItem {
  itemName: string;
  quantity: number;
  price: number;
  total: number;
}

const createEmptyItem = (): ServiceItem => ({
  itemName: '',
  quantity: 1,
  price: 0,
  total: 0,
});

const createInitialForm = (): OrganizerServicePayload => ({
  serviceName: '',
  category: 'decoration',
  description: '',
  pricingType: 'fixed',
  items: [createEmptyItem()],
  totalPrice: 0,
  isActive: true,
});

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

function OrganizerServicesPage() {
  const [services, setServices] = useState<OrganizerService[]>([]);
  const [formData, setFormData] =
    useState<OrganizerServicePayload>(createInitialForm());

  const [editingServiceId, setEditingServiceId] = useState<string | null>(
    null,
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const calculateTotal = (items: ServiceItem[]) =>
    items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0,
    );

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

  const resetForm = () => {
    setFormData(createInitialForm());
    setEditingServiceId(null);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    if (saving) return;

    setModalOpen(false);
    resetForm();
    setError('');
  };

  const handleBasicChange = (
    field: 'serviceName' | 'category' | 'description',
    value: string,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleItemChange = (
    index: number,
    field: 'itemName' | 'quantity' | 'price',
    value: string,
  ) => {
    setFormData((previous) => {
      const items = [...previous.items];
      const existingItem = items[index];

      if (!existingItem) return previous;

      const item = { ...existingItem };

      if (field === 'itemName') {
        item.itemName = value;
      } else if (field === 'quantity') {
        item.quantity = value === '' ? 0 : Number(value);
      } else {
        item.price = value === '' ? 0 : Number(value);
      }

      item.total = item.quantity * item.price;
      items[index] = item;

      return {
        ...previous,
        items,
        totalPrice: calculateTotal(items),
      };
    });
  };

  const handleAddItem = () => {
    setFormData((previous) => ({
      ...previous,
      items: [...previous.items, createEmptyItem()],
    }));
  };

  const handleRemoveItem = (index: number) => {
    setFormData((previous) => {
      const items = previous.items.filter(
        (_, itemIndex) => itemIndex !== index,
      );

      return {
        ...previous,
        items,
        totalPrice: calculateTotal(items),
      };
    });
  };

  const handleEdit = (service: OrganizerService) => {
    const items: ServiceItem[] = service.items?.length
      ? service.items.map((item) => ({
          itemName: item.itemName,
          quantity: item.quantity,
          price: item.price,
          total: item.quantity * item.price,
        }))
      : [createEmptyItem()];

    setFormData({
      serviceName: service.serviceName,
      category: service.category,
      description: service.description,
      pricingType: 'fixed',
      items,
      totalPrice: calculateTotal(items),
      price: service.price,
      images: service.images || [],
      isActive: service.isActive,
    });

    setEditingServiceId(service._id);
    setError('');
    setSuccess('');
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!formData.serviceName.trim()) {
      setError('Please enter a service name.');
      return;
    }

    if (!formData.description.trim()) {
      setError('Please enter a service description.');
      return;
    }

    if (formData.items.length === 0) {
      setError('Please add at least one item.');
      return;
    }

    for (const item of formData.items) {
      if (!item.itemName.trim()) {
        setError('Please enter the name of every item.');
        return;
      }

      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        setError('Each item must have a quantity of at least 1.');
        return;
      }

      if (!Number.isFinite(item.price) || item.price <= 0) {
        setError('Each item must have a price greater than zero.');
        return;
      }
    }

    const items = formData.items.map((item) => ({
      itemName: item.itemName.trim(),
      quantity: item.quantity,
      price: item.price,
      total: item.quantity * item.price,
    }));

    const totalPrice = calculateTotal(items);

    const payload: OrganizerServicePayload = {
      serviceName: formData.serviceName.trim(),
      category: formData.category,
      description: formData.description.trim(),
      pricingType: 'fixed',
      items,
      totalPrice,
      price: totalPrice,
      images: formData.images || [],
      isActive: formData.isActive ?? true,
    };

    setSaving(true);

    try {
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
      setError('Unable to save the service. Please check your details.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (serviceId: string) => {
    if (!window.confirm('Are you sure you want to delete this service?')) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await deleteOrganizerService(serviceId);

      setServices((previous) =>
        previous.filter((service) => service._id !== serviceId),
      );

      setSuccess('Service deleted successfully.');
    } catch {
      setError('Unable to delete this service.');
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography
          component="div"
          variant="h4"
          sx={{ fontWeight: 700, mb: 1 }}
        >
          My Services
        </Typography>

        <Typography component="div" sx={{ color: 'text.secondary', mb: 2 }}>
          Add and manage your business services with transparent fixed prices.
        </Typography>

        <Button
          variant="contained"
          onClick={handleOpenAddModal}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          + Add New Service
        </Button>
      </Box>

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
        <DialogTitle sx={{ fontWeight: 700 }}>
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

          <Box component="form" id="service-form" onSubmit={handleSubmit}>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <TextField
                label="Service Name"
                placeholder="Example: DJ, Mehendi Artist, Magician"
                value={formData.serviceName}
                onChange={(event) =>
                  handleBasicChange('serviceName', event.target.value)
                }
                required
                fullWidth
              />

              <TextField
                select
                label="Service Category"
                value={formData.category}
                onChange={(event) =>
                  handleBasicChange(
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

              <TextField
                label="Service Description"
                placeholder="Describe what is included in this service..."
                value={formData.description}
                onChange={(event) =>
                  handleBasicChange('description', event.target.value)
                }
                multiline
                rows={4}
                required
                fullWidth
              />

              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  backgroundColor: '#fff4f7',
                  border: '1px solid #f0d5e2',
                }}
              >
                <Typography component="div" sx={{ fontWeight: 700 }}>
                  Pricing Type: Fixed Price
                </Typography>

                <Typography
                  component="div"
                  variant="body2"
                  sx={{ color: 'text.secondary', mt: 0.5 }}
                >
                  Customers will see the exact price before booking.
                </Typography>
              </Box>

              <Box>
                <Typography component="div" variant="h6" sx={{ fontWeight: 700 }}>
                  Items Included
                </Typography>

                <Typography component="div" sx={{ color: 'text.secondary' }}>
                  Add the items or service details included in this service.
                </Typography>
              </Box>

              {formData.items.map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 2,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 2,
                    }}
                  >
                    <Typography component="div" sx={{ fontWeight: 700 }}>
                      Item {index + 1}
                    </Typography>

                    <IconButton
                      color="error"
                      aria-label="Remove item"
                      onClick={() => handleRemoveItem(index)}
                      disabled={formData.items.length === 1}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>

                  <Stack spacing={2}>
                    <TextField
                      label="Item Name"
                      placeholder="Example: Balloon decoration"
                      value={item.itemName}
                      onChange={(event) =>
                        handleItemChange(index, 'itemName', event.target.value)
                      }
                      required
                      fullWidth
                    />

                    <TextField
                      label="Quantity"
                      type="number"
                      value={item.quantity}
                      onChange={(event) =>
                        handleItemChange(index, 'quantity', event.target.value)
                      }
                      slotProps={{
                        htmlInput: {
                          min: 1,
                          step: 1,
                        },
                      }}
                      required
                      fullWidth
                    />

                    <TextField
                      label="Price per item (₹)"
                      type="number"
                      value={item.price}
                      onChange={(event) =>
                        handleItemChange(index, 'price', event.target.value)
                      }
                      slotProps={{
                        htmlInput: {
                          min: 0.01,
                          step: 0.01,
                        },
                      }}
                      required
                      fullWidth
                    />

                    <Typography
                      component="div"
                      sx={{
                        textAlign: 'right',
                        fontWeight: 700,
                      }}
                    >
                      Item Total: {formatCurrency(item.quantity * item.price)}
                    </Typography>
                  </Stack>
                </Box>
              ))}

              <Button
                variant="outlined"
                onClick={handleAddItem}
                sx={{ textTransform: 'none' }}
              >
                + Add Another Item
              </Button>

              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: 'action.hover',
                }}
              >
                <Typography component="div" sx={{ color: 'text.secondary' }}>
                  Total Fixed Package Price
                </Typography>

                <Typography
                  component="div"
                  variant="h5"
                  sx={{ fontWeight: 700 }}
                >
                  {formatCurrency(formData.totalPrice)}
                </Typography>
              </Box>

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
                  label="Service Active"
                />
              )}
            </Stack>
          </Box>
        </DialogContent>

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

      <Typography
        component="div"
        variant="h6"
        sx={{ fontWeight: 700, mb: 2 }}
      >
        My Listed Services
      </Typography>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : services.length === 0 ? (
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ py: 5, textAlign: 'center' }}>
            <Typography component="div" variant="h6">
              No services added yet
            </Typography>

            <Typography component="div" sx={{ color: 'text.secondary', mt: 1 }}>
              Click Add New Service to add your first service.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={2}>
          {services.map((service) => (
            <Card key={service._id} sx={{ borderRadius: 3 }}>
              <CardContent>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  sx={{
                    justifyContent: 'space-between',
                    alignItems: {
                      xs: 'flex-start',
                      sm: 'center',
                    },
                  }}
                >
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      component="div"
                      variant="h6"
                      sx={{ fontWeight: 700 }}
                    >
                      {service.serviceName}
                    </Typography>

                    <Typography
                      component="div"
                      sx={{ color: 'text.secondary', mt: 1 }}
                    >
                      {service.description}
                    </Typography>

                    <Typography
                      component="div"
                      sx={{ mt: 1, fontWeight: 700 }}
                    >
                      {formatCurrency(
                        service.totalPrice ?? service.price ?? 0,
                      )}
                    </Typography>

                    {(service.items || []).length > 0 && (
                      <Box sx={{ mt: 2 }}>
                        <Typography
                          component="div"
                          sx={{ fontWeight: 700, mb: 1 }}
                        >
                          Items Included
                        </Typography>

                        {(service.items || []).map((item, index) => (
                          <Box
                            key={item._id || index}
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              mb: 1,
                            }}
                          >
                            <Typography component="div" variant="body2">
                              {item.itemName} × {item.quantity}
                            </Typography>

                            <Typography
                              component="div"
                              variant="body2"
                              sx={{ fontWeight: 600 }}
                            >
                              {formatCurrency(
                                item.total ?? item.quantity * item.price,
                              )}
                            </Typography>
                          </Box>
                        ))}

                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            mt: 1,
                            pt: 1,
                            borderTop: '1px solid',
                            borderColor: 'divider',
                          }}
                        >
                          <Typography component="div" sx={{ fontWeight: 700 }}>
                            Total Fixed Price
                          </Typography>

                          <Typography component="div" sx={{ fontWeight: 700 }}>
                            {formatCurrency(
                              service.totalPrice ?? service.price ?? 0,
                            )}
                          </Typography>
                        </Box>
                      </Box>
                    )}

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

                      <Chip
                        size="small"
                        color="primary"
                        label="Fixed Price"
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
