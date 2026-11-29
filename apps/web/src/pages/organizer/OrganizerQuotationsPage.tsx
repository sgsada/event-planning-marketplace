
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';

import {
  getMyOrganizerEnquiries,
  type OrganizerEnquiry,
} from '../../services/enquiry.service';

import {
  getMyOrganizerQuotations,
  createOrganizerQuotation,
  type CustomerQuotation,
} from '../../services/quotation.service';

import {
  getMyOrganizerServices,
  type OrganizerService,
} from '../../services/organizer-service.service';


interface QuotationFormItem {
  name: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

const createEmptyItem = (): QuotationFormItem => ({
  name: '',
  description: '',
  quantity: 1,
  unitPrice: 0,
});

const getDefaultValidityDate = (): string => {
  const date = new Date();
  date.setDate(date.getDate() + 7);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const formatCurrency = (amount: number): string =>
  `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value: string): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Not available';
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const getErrorMessage = (error: unknown): string => {
  const apiError = error as {
    response?: {
      data?: {
        message?: string;
      };
    };
  };

  return (
    apiError.response?.data?.message ||
    'Something went wrong. Please try again.'
  );
};

function OrganizerQuotationsPage() {
  const [enquiries, setEnquiries] = useState<OrganizerEnquiry[]>([]);
  const [services, setServices] = useState<OrganizerService[]>([]);
  const [quotations, setQuotations] = useState<CustomerQuotation[]>([]);

  const [selectedEnquiryId, setSelectedEnquiryId] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [items, setItems] = useState<QuotationFormItem[]>([
    createEmptyItem(),
  ]);

  const [discount, setDiscount] = useState(0);
  const [terms, setTerms] = useState('');
  const [validUntil, setValidUntil] = useState(getDefaultValidityDate());

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const activeServices = useMemo(
    () => services.filter((service) => service.isActive),
    [services],
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) => total + item.quantity * item.unitPrice,
        0,
      ),
    [items],
  );

  const totalAmount = subtotal - discount;

  const loadPageData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [enquiryData, quotationData, serviceData] = await Promise.all([
        getMyOrganizerEnquiries(),
        getMyOrganizerQuotations(),
        getMyOrganizerServices(),
      ]);

      setEnquiries(enquiryData);
      setQuotations(quotationData);
      setServices(serviceData);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPageData();
  }, [loadPageData]);

  const updateItem = (
    index: number,
    field: keyof QuotationFormItem,
    value: string | number,
  ) => {
    setItems((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  const addItem = () => {
    setItems((previous) => [...previous, createEmptyItem()]);
  };

  const removeItem = (index: number) => {
    setItems((previous) =>
      previous.length === 1
        ? previous
        : previous.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const resetForm = () => {
    setSelectedEnquiryId('');
    setSelectedServiceId('');
    setTitle('');
    setDescription('');
    setItems([createEmptyItem()]);
    setDiscount(0);
    setTerms('');
    setValidUntil(getDefaultValidityDate());
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!selectedEnquiryId) {
      setError('Please select an enquiry.');
      return;
    }

    if (!selectedServiceId) {
      setError('Please select one of your active services.');
      return;
    }

    if (!title.trim() || title.trim().length < 3) {
      setError('Quotation title must contain at least 3 characters.');
      return;
    }

    if (!description.trim() || description.trim().length < 10) {
      setError('Description must contain at least 10 characters.');
      return;
    }

    if (
      items.length === 0 ||
      items.some(
        (item) =>
          !item.name.trim() ||
          item.name.trim().length < 2 ||
          item.name.trim().length > 150,
      )
    ) {
      setError('Each item must have a name between 2 and 150 characters.');
      return;
    }

    if (
      items.some(
        (item) =>
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 10000 ||
          !Number.isFinite(item.unitPrice) ||
          item.unitPrice < 0 ||
          item.unitPrice > 100000000,
      )
    ) {
      setError('Please enter valid quantities and prices for all items.');
      return;
    }

    if (
      items.some(
        (item) =>
          item.description.trim().length > 500,
      )
    ) {
      setError('An item description cannot exceed 500 characters.');
      return;
    }

    if (!Number.isFinite(discount) || discount < 0 || discount > subtotal) {
      setError('Discount cannot be greater than the quotation subtotal.');
      return;
    }

    if (terms.trim().length > 2000) {
      setError('Terms and conditions cannot exceed 2000 characters.');
      return;
    }

    if (!validUntil) {
      setError('Please select a quotation validity date.');
      return;
    }

    const validityDate = new Date(`${validUntil}T23:59:59`);

    if (
      Number.isNaN(validityDate.getTime()) ||
      validityDate.getTime() <= Date.now()
    ) {
      setError('Please choose a future quotation validity date.');
      return;
    }

    if (subtotal <= 0 || totalAmount < 0) {
      setError('The quotation total must be greater than zero.');
      return;
    }

    try {
      setSaving(true);

      await createOrganizerQuotation({
        enquiryId: selectedEnquiryId,
        organizerServiceId: selectedServiceId,
        title: title.trim(),
        description: description.trim(),
        items: items.map((item) => ({
          name: item.name.trim(),
          description: item.description.trim() || undefined,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        discount,
        termsAndConditions: terms.trim() || undefined,
        validUntil: validityDate.toISOString(),
      });

      setSuccess('Quotation submitted successfully.');

      resetForm();

      const updatedQuotations = await getMyOrganizerQuotations();
      setQuotations(updatedQuotations);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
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
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            My Quotations
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Create quotations for customer enquiries and track your submissions.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => void loadPageData()}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Stack spacing={3}>
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                Create a Quotation
              </Typography>

              {enquiries.length === 0 ? (
                <Alert severity="info">
                  You do not have any customer enquiries to quote on yet.
                </Alert>
              ) : activeServices.length === 0 ? (
                <Alert severity="warning">
                  You need at least one active service before you can submit a
                  quotation. Add or activate a service in My Services.
                </Alert>
              ) : (
                <Box component="form" onSubmit={handleSubmit}>
                  <Stack spacing={2.5}>
                    <TextField
                      select
                      label="Customer Enquiry"
                      value={selectedEnquiryId}
                      onChange={(event) =>
                        setSelectedEnquiryId(event.target.value)
                      }
                      required
                      fullWidth
                    >
                      {enquiries.map((enquiry) => (
                        <MenuItem key={enquiry._id} value={enquiry._id}>
                          {`Enquiry #${enquiry._id.slice(-6)}`}
                        </MenuItem>
                      ))}
                    </TextField>

                    <TextField
                      select
                      label="Your Service"
                      value={selectedServiceId}
                      onChange={(event) =>
                        setSelectedServiceId(event.target.value)
                      }
                      required
                      fullWidth
                      helperText="Select the active service this quotation is based on."
                    >
                      {activeServices.map((service) => (
                        <MenuItem key={service._id} value={service._id}>
                          {service.serviceName}
                        </MenuItem>
                      ))}
                    </TextField>

                    <TextField
                      label="Quotation Title"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="Example: Birthday Party Decoration Package"
                      required
                      fullWidth
                    />

                    <TextField
                      label="Quotation Description"
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      multiline
                      rows={3}
                      required
                      fullWidth
                    />

                    <Divider />

                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        Quotation Items
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
                        Add each service or item included in your quotation.
                      </Typography>
                    </Box>

                    {items.map((item, index) => (
                      <Card
                        key={index}
                        variant="outlined"
                        sx={{ p: 2, borderRadius: 2 }}
                      >
                        <Stack spacing={2}>
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <Typography sx={{ fontWeight: 600 }}>
                              Item {index + 1}
                            </Typography>

                            <IconButton
                              color="error"
                              aria-label={`Remove item ${index + 1}`}
                              onClick={() => removeItem(index)}
                              disabled={items.length === 1}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Box>

                          <TextField
                            label="Item Name"
                            value={item.name}
                            onChange={(event) =>
                              updateItem(index, 'name', event.target.value)
                            }
                            required
                            fullWidth
                          />

                          <TextField
                            label="Item Description (Optional)"
                            value={item.description}
                            onChange={(event) =>
                              updateItem(
                                index,
                                'description',
                                event.target.value,
                              )
                            }
                            multiline
                            rows={2}
                            fullWidth
                          />

                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: { xs: 'column', sm: 'row' },
                              gap: 2,
                            }}
                          >
                            <TextField
                              label="Quantity"
                              type="number"
                              value={item.quantity}
                              onChange={(event) =>
                                updateItem(
                                  index,
                                  'quantity',
                                  Number(event.target.value),
                                )
                              }
                              slotProps={{
                                htmlInput: {
                                  min: 1,
                                  max: 10000,
                                  step: 1,
                                },
                              }}
                              required
                              fullWidth
                            />

                            <TextField
                              label="Unit Price (₹)"
                              type="number"
                              value={item.unitPrice}
                              onChange={(event) =>
                                updateItem(
                                  index,
                                  'unitPrice',
                                  Number(event.target.value),
                                )
                              }
                              slotProps={{
                                htmlInput: {
                                  min: 0,
                                  max: 100000000,
                                  step: 0.01,
                                },
                              }}
                              required
                              fullWidth
                            />
                          </Box>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ textAlign: 'right' }}
                          >
                            Item total:{' '}
                            <strong>
                              {formatCurrency(item.quantity * item.unitPrice)}
                            </strong>
                          </Typography>
                        </Stack>
                      </Card>
                    ))}

                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={addItem}
                      sx={{ alignSelf: 'flex-start' }}
                    >
                      Add Item
                    </Button>

                    <Divider />

                    <TextField
                      label="Discount (₹)"
                      type="number"
                      value={discount}
                      onChange={(event) =>
                        setDiscount(Number(event.target.value))
                      }
                      slotProps={{
                        htmlInput: {
                          min: 0,
                          max: subtotal,
                          step: 0.01,
                        },
                      }}
                      fullWidth
                    />

                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: 'action.hover',
                      }}
                    >
                      <Stack spacing={1}>
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                          }}
                        >
                          <Typography color="text.secondary">
                            Subtotal
                          </Typography>
                          <Typography>{formatCurrency(subtotal)}</Typography>
                        </Box>

                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                          }}
                        >
                          <Typography color="text.secondary">
                            Discount
                          </Typography>
                          <Typography color="error.main">
                            - {formatCurrency(discount)}
                          </Typography>
                        </Box>

                        <Divider />

                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                          }}
                        >
                          <Typography sx={{ fontWeight: 700 }}>
                            Total
                          </Typography>
                          <Typography sx={{ fontWeight: 700 }}>
                            {formatCurrency(totalAmount)}
                          </Typography>
                        </Box>
                      </Stack>
                    </Box>

                    <TextField
                      label="Terms and Conditions (Optional)"
                      value={terms}
                      onChange={(event) => setTerms(event.target.value)}
                      multiline
                      rows={3}
                      fullWidth
                    />

                    <TextField
                      label="Quotation Valid Until"
                      type="date"
                      value={validUntil}
                      onChange={(event) => setValidUntil(event.target.value)}
                      slotProps={{
                        inputLabel: {
                          shrink: true,
                        },
                        htmlInput: {
                          min: getDefaultValidityDate(),
                        },
                      }}
                      required
                      fullWidth
                    />

                    <Button
                      type="submit"
                      variant="contained"
                      disabled={saving || subtotal <= 0 || totalAmount < 0}
                      size="large"
                    >
                      {saving ? 'Submitting...' : 'Submit Quotation'}
                    </Button>
                  </Stack>
                </Box>
              )}
            </CardContent>
          </Card>

          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              Submitted Quotations
            </Typography>

            {quotations.length === 0 ? (
              <Card variant="outlined" sx={{ borderRadius: 3 }}>
                <CardContent sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">
                    You have not submitted any quotations yet.
                  </Typography>
                </CardContent>
              </Card>
            ) : (
              <Stack spacing={2}>
                {quotations.map((quotation) => (
                  <Card
                    key={quotation._id}
                    variant="outlined"
                    sx={{ borderRadius: 3 }}
                  >
                    <CardContent>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: { xs: 'column', sm: 'row' },
                          justifyContent: 'space-between',
                          gap: 2,
                        }}
                      >
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {quotation.title}
                          </Typography>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 0.5 }}
                          >
                            Submitted {formatDate(quotation.createdAt)}
                          </Typography>

                          <Typography variant="body2" sx={{ mt: 1 }}>
                            Valid until: {formatDate(quotation.validUntil)}
                          </Typography>
                        </Box>

                        <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            {formatCurrency(quotation.totalAmount)}
                          </Typography>

                          <Typography
                            variant="body2"
                            sx={{
                              textTransform: 'capitalize',
                              color:
                                quotation.status === 'accepted'
                                  ? 'success.main'
                                  : quotation.status === 'rejected'
                                    ? 'error.main'
                                    : 'text.secondary',
                            }}
                          >
                            {quotation.status}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            )}
          </Box>
        </Stack>
      )}
    </Box>
  );
}

export default OrganizerQuotationsPage;
