
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Checkbox,
  Divider,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
} from '@mui/material';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AddIcon from '@mui/icons-material/Add';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import CloseIcon from '@mui/icons-material/Close';

import {
  addToShortlist,
  getMyShortlist,
  getPublicGalleryByTheme,
  removeFromShortlist,
  saveCustomerPackageCustomization,
  type OrganizerGalleryItem,
  type CustomerShortlistItem,
  type CustomerPackageCustomizationInput,
} from '../../services/organizer-gallery.service';

import {
  getAvailableOrganizerServices,
  type PublicOrganizerService,
} from '../../services/organizer-service.service';

import type { EventOccasion } from '../../services/event.service';

interface GalleryNavigationState {
  occasion?: EventOccasion;
  returnTo?: string;
  returnState?: unknown;
}

const occasionLabels: Record<EventOccasion, string> = {
  birthday: 'Birthday',
  wedding: 'Wedding',
  engagement: 'Engagement',
  anniversary: 'Anniversary',
  'baby-shower': 'Baby Shower',
  graduation: 'Graduation',
  'corporate-event': 'Corporate Event',
  other: 'Other Celebration',
};

const categoryLabels: Record<string, string> = {
  decoration: 'Decoration',
  'birthday-theme': 'Birthday Theme',
  'balloon-decoration': 'Balloon Decoration',
  'stage-decoration': 'Stage Decoration',
  other: 'Other',
};

const formatCurrency = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const getCatalogueServicePrice = (service: PublicOrganizerService) =>
  Number(service.totalPrice || service.price || 0);

function CustomerThemeGalleryPage() {
  const { theme } = useParams<{ theme: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const navigationState =
    (location.state as GalleryNavigationState | null) ?? null;

  const selectedOccasion: EventOccasion =
    navigationState?.occasion ?? 'birthday';

  const occasionLabel =
    occasionLabels[selectedOccasion] ?? 'Celebration';

  const returnTo = navigationState?.returnTo;
  const returnState = navigationState?.returnState;

  const [gallery, setGallery] = useState<OrganizerGalleryItem[]>([]);
  const [shortlist, setShortlist] = useState<OrganizerGalleryItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [shortlistLoading, setShortlistLoading] = useState(true);

  const [error, setError] = useState('');
  const [shortlistError, setShortlistError] = useState('');

  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [updatingIds, setUpdatingIds] = useState<string[]>([]);

  const [showShortlistOnly, setShowShortlistOnly] = useState(false);

  const [availableServices, setAvailableServices] = useState<
    PublicOrganizerService[]
  >([]);

  const [servicesLoading, setServicesLoading] = useState(false);
  const [servicesError, setServicesError] = useState('');

  const [customisingPackage, setCustomisingPackage] =
    useState<OrganizerGalleryItem | null>(null);

  const [customSelections, setCustomSelections] =
    useState<Record<string, boolean>>({});

  const [customQuantities, setCustomQuantities] =
    useState<Record<string, number>>({});

  const [selectedServiceId, setSelectedServiceId] = useState('');

  const [additionalServices, setAdditionalServices] = useState<
    PublicOrganizerService[]
  >([]);

  const [customisationError, setCustomisationError] = useState('');
  const [savingCustomization, setSavingCustomization] = useState(false);

  const [selectingPackageId, setSelectingPackageId] =
    useState<string | null>(null);

  // Image expand preview state
  const [previewImage, setPreviewImage] =
    useState<OrganizerGalleryItem | null>(null);

  const formatThemeName = (value: string) =>
    value
      .split(/[\s-]+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

  const getOrganizerName = (item: OrganizerGalleryItem) => {
    if (typeof item.organizerId === 'object') {
      return (
        item.organizerId.businessName ||
        item.organizerId.name ||
        'Event Organizer'
      );
    }

    return 'Event Organizer';
  };

  const getPackageTotal = (item: OrganizerGalleryItem) => {
    if (typeof item.packagePrice === 'number') {
      return item.packagePrice;
    }

    return (item.packageItems || []).reduce(
      (total, service) =>
        total +
        (service.isIncluded
          ? service.quantity * service.unitPrice
          : 0),
      0,
    );
  };

  const getPackageItemKey = (
    service: NonNullable<OrganizerGalleryItem['packageItems']>[number],
    index: number,
  ) => service._id || `${service.itemName}-${index}`;

  const getCustomisedTotal = () => {
    if (!customisingPackage) return 0;

    const packageTotal = (customisingPackage.packageItems || []).reduce(
      (total, service, index) => {
        const key = getPackageItemKey(service, index);
        const isSelected = customSelections[key] ?? service.isIncluded;
        const quantity = customQuantities[key] ?? service.quantity;

        return total + (isSelected ? quantity * service.unitPrice : 0);
      },
      0,
    );

    const additionalServicesTotal = additionalServices.reduce(
      (total, service) => total + getCatalogueServicePrice(service),
      0,
    );

    return packageTotal + additionalServicesTotal;
  };

  useEffect(() => {
    const loadAvailableServices = async () => {
      try {
        setServicesLoading(true);
        setServicesError('');

        const result = await getAvailableOrganizerServices();

        setAvailableServices(
          result.filter(
            (service) =>
              service.isActive && getCatalogueServicePrice(service) >= 0,
          ),
        );
      } catch (err) {
        setServicesError(
          err instanceof Error
            ? err.message
            : 'Unable to load additional services.',
        );
      } finally {
        setServicesLoading(false);
      }
    };

    void loadAvailableServices();
  }, []);

  const openCustomisation = (item: OrganizerGalleryItem) => {
    if (item.mediaType !== 'image') return;

    if (!item.packageItems || item.packageItems.length === 0) {
      setError('This package does not have configurable services yet.');
      return;
    }

    const selections: Record<string, boolean> = {};
    const quantities: Record<string, number> = {};

    item.packageItems.forEach((service, index) => {
      const key = getPackageItemKey(service, index);
      selections[key] = service.isIncluded;
      quantities[key] = service.quantity;
    });

    setCustomSelections(selections);
    setCustomQuantities(quantities);
    setAdditionalServices([]);
    setSelectedServiceId('');
    setCustomisationError('');
    setCustomisingPackage(item);
  };

  const closeCustomisation = () => {
    if (savingCustomization) return;

    setCustomisingPackage(null);
    setCustomSelections({});
    setCustomQuantities({});
    setAdditionalServices([]);
    setSelectedServiceId('');
    setCustomisationError('');
  };

  const handleServiceSelection = (key: string, checked: boolean) => {
    setCustomSelections((current) => ({
      ...current,
      [key]: checked,
    }));
  };

  const handleQuantityChange = (
    key: string,
    value: string,
    minQuantity: number,
    maxQuantity?: number,
  ) => {
    if (value === '') {
      setCustomQuantities((current) => ({
        ...current,
        [key]: minQuantity,
      }));
      return;
    }

    let quantity = Number(value);

    if (!Number.isInteger(quantity)) return;

    quantity = Math.max(minQuantity, quantity);

    if (maxQuantity !== undefined) {
      quantity = Math.min(maxQuantity, quantity);
    }

    setCustomQuantities((current) => ({
      ...current,
      [key]: quantity,
    }));
  };

  const handleAddAdditionalService = () => {
    if (!selectedServiceId) {
      setCustomisationError('Please select an additional service.');
      return;
    }

    const selectedService = availableServices.find(
      (service) => service._id === selectedServiceId,
    );

    if (!selectedService) {
      setCustomisationError('The selected service is not available.');
      return;
    }

    if (
      additionalServices.some(
        (service) => service._id === selectedService._id,
      )
    ) {
      setCustomisationError('This service has already been added.');
      return;
    }

    setAdditionalServices((current) => [...current, selectedService]);
    setSelectedServiceId('');
    setCustomisationError('');
  };

  const handleRemoveAdditionalService = (serviceId: string) => {
    setAdditionalServices((current) =>
      current.filter((service) => service._id !== serviceId),
    );
    setCustomisationError('');
  };

  const handleUpdatePackage = async () => {
    if (!customisingPackage || savingCustomization) return;

    setCustomisationError('');

    if (getCustomisedTotal() <= 0) {
      setCustomisationError('Please select at least one service.');
      return;
    }

    const originalItems = customisingPackage.packageItems || [];

    if (originalItems.some((item) => !item._id)) {
      setCustomisationError(
        'Some package items are missing their IDs. Please contact the organiser.',
      );
      return;
    }

    const packageItems: CustomerPackageCustomizationInput['packageItems'] = [
      ...originalItems.map((service, index) => {
        const key = getPackageItemKey(service, index);

        return {
          sourceItemId: service._id!,
          quantity: customQuantities[key] ?? service.quantity,
          isIncluded: customSelections[key] ?? service.isIncluded,
        };
      }),
      ...additionalServices.map((service) => ({
        serviceId: service._id,
        quantity: 1,
        isIncluded: true,
      })),
    ];

    const payload: CustomerPackageCustomizationInput = {
      galleryPackageId: customisingPackage._id,
      packageItems,
    };

    try {
      setSavingCustomization(true);

      const savedCustomization =
        await saveCustomerPackageCustomization(payload);

      navigate(`/customer/package-review/${savedCustomization._id}`, {
        state: {
          returnTo: location.pathname,
          returnState: location.state,
          occasion: selectedOccasion,
        },
      });
    } catch (err) {
      setCustomisationError(
        err instanceof Error
          ? err.message
          : 'Unable to save your customised package. Please try again.',
      );
    } finally {
      setSavingCustomization(false);
    }
  };

  
  const handleSelectPackage = async (item: OrganizerGalleryItem) => {
    if (item.mediaType !== 'image' || selectingPackageId) return;

    const originalItems = item.packageItems || [];

    if (originalItems.length === 0) {
      setError(
        'This package has no configurable services yet. Please contact the organiser.',
      );
      return;
    }

    if (originalItems.some((service) => !service._id)) {
      setError(
        'Some package items are missing their IDs. Please contact the organiser.',
      );
      return;
    }

    try {
      setError('');
      setSelectingPackageId(item._id);

      const payload: CustomerPackageCustomizationInput = {
        galleryPackageId: item._id,
        packageItems: originalItems.map((service) => ({
          sourceItemId: service._id!,
          quantity: service.quantity,
          isIncluded: service.isIncluded,
        })),
      };

      const savedCustomization =
        await saveCustomerPackageCustomization(payload);

      const selectedThemePhoto = {
        _id: item._id,
        title: item.title,
        mediaUrl: item.mediaUrl,
        theme: item.theme || theme || '',
      };

      const selectedThemePackage = {
        _id: item._id,
        customizationId: savedCustomization._id,
        title: item.title,
        description: item.description,
        category: item.category,
        occasion: item.occasion,
        theme: item.theme,
        mediaUrl: item.mediaUrl,
        packagePrice: getPackageTotal(item),
        characterName: item.characterName,
        birthdayNumber: item.birthdayNumber,
        packageItems: item.packageItems || [],
        isCustomised: false,
        additionalServices: [],
      };

      // Preserve the selected package if the destination page reloads.
      sessionStorage.setItem(
        'selectedThemePackage',
        JSON.stringify({
          selectedThemePhoto,
          selectedThemePackage,
          occasion: selectedOccasion,
        }),
      );

      navigate(returnTo || '/customer/my-events', {
        state: {
          selectedThemePhoto,
          selectedThemePackage,
          returnState,
          occasion: selectedOccasion,
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to select this package. Please try again.',
      );
    } finally {
      setSelectingPackageId(null);
    }
  };

  const loadShortlist = async () => {
    try {
      setShortlistLoading(true);
      setShortlistError('');

      const result: CustomerShortlistItem[] = await getMyShortlist();

      const validItems = result
        .map((entry) => entry.galleryItemId)
        .filter(
          (item): item is OrganizerGalleryItem =>
            typeof item === 'object' &&
            item !== null &&
            item.isActive &&
            item.mediaType === 'image',
        );

      setShortlist(validItems);
      setShortlistedIds(validItems.map((item) => item._id));
    } catch (err) {
      setShortlistError(
        err instanceof Error
          ? err.message
          : 'Unable to load your shortlisted packages.',
      );
    } finally {
      setShortlistLoading(false);
    }
  };

  useEffect(() => {
    const loadGallery = async () => {
      if (!theme) {
        setError(`${occasionLabel} theme not found.`);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const result = await getPublicGalleryByTheme(theme);
        setGallery(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : `Unable to load ${occasionLabel.toLowerCase()} packages.`,
        );
      } finally {
        setLoading(false);
      }
    };

    void loadGallery();
  }, [theme, occasionLabel]);

  useEffect(() => {
    void loadShortlist();
  }, []);

  const handleBack = () => {
    if (returnTo) {
      navigate(returnTo, {
        state: {
          ...navigationState,
          returnState,
          occasion: selectedOccasion,
        },
      });
    } else {
      navigate('/customer/themes', {
        state: { occasion: selectedOccasion },
      });
    }
  };

  const handleShortlist = async (item: OrganizerGalleryItem) => {
    if (updatingIds.includes(item._id)) return;

    const isAlreadyShortlisted = shortlistedIds.includes(item._id);

    setUpdatingIds((current) => [...current, item._id]);
    setShortlistError('');

    try {
      if (isAlreadyShortlisted) {
        await removeFromShortlist(item._id);

        setShortlistedIds((current) =>
          current.filter((id) => id !== item._id),
        );

        setShortlist((current) =>
          current.filter((photo) => photo._id !== item._id),
        );
      } else {
        await addToShortlist(item._id);

        setShortlistedIds((current) =>
          current.includes(item._id)
            ? current
            : [...current, item._id],
        );

        setShortlist((current) =>
          current.some((photo) => photo._id === item._id)
            ? current
            : [item, ...current],
        );
      }
    } catch (err) {
      setShortlistError(
        err instanceof Error
          ? err.message
          : 'Unable to update your shortlist.',
      );
    } finally {
      setUpdatingIds((current) =>
        current.filter((id) => id !== item._id),
      );
    }
  };

  const visibleGallery = showShortlistOnly ? shortlist : gallery;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#FFF9FC',
        pb: 6,
      }}
    >
      {/* Top navigation */}
      <Box
        sx={{
          px: { xs: 2, md: 5 },
          py: 2,
          bgcolor: '#fff',
          borderBottom: '1px solid #F3E3EC',
        }}
      >
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
          sx={{
            color: '#70245C',
            fontWeight: 700,
            textTransform: 'none',
          }}
        >
          Back
        </Button>
      </Box>

      {/* Main booking hero */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          px: { xs: 2.5, sm: 4, md: 8 },
          py: { xs: 5, md: 8 },
          color: '#fff',
          background:
            'linear-gradient(115deg, #542044 0%, #8F286B 55%, #E46E79 100%)',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: 300,
            height: 300,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.07)',
            right: { xs: -130, md: 70 },
            top: -120,
          }}
        />

        <Box sx={{ position: 'relative', maxWidth: 850 }}>
          <Chip
            label={`${occasionLabel} COLLECTION`}
            sx={{
              mb: 2,
              color: '#fff',
              bgcolor: 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.35)',
              fontWeight: 800,
              letterSpacing: 1,
            }}
          />

          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 32, sm: 42, md: 52 },
              lineHeight: 1.12,
              fontWeight: 900,
              mb: 2,
            }}
          >
            Choose Your Decoration Package.
            <Box component="span" sx={{ display: 'block', color: '#FFE0E8' }}>
              Customise It. Book It Online.
            </Box>
          </Typography>

          <Typography
            sx={{
              fontSize: { xs: 15, md: 18 },
              lineHeight: 1.8,
              maxWidth: 690,
              color: 'rgba(255,255,255,0.9)',
            }}
          >
            Discover beautiful decoration packages for your celebration.
            Choose a design, customise the services you need, check your
            package price and confirm your booking with online payment.
          </Typography>

          <Box
            sx={{
              display: 'flex',
              gap: 1.5,
              flexWrap: 'wrap',
              mt: 3,
            }}
          >
            <Button
              variant="contained"
              onClick={() =>
                document
                  .getElementById('decoration-packages')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              endIcon={<ShoppingBagOutlinedIcon />}
              sx={{
                px: 3,
                py: 1.3,
                bgcolor: '#fff',
                color: '#79245E',
                fontWeight: 800,
                textTransform: 'none',
                '&:hover': {
                  bgcolor: '#FFEAF2',
                },
              }}
            >
              Explore Packages
            </Button>

            <Button
              variant="outlined"
              onClick={() => setShowShortlistOnly(true)}
              startIcon={<FavoriteBorderIcon />}
              sx={{
                px: 2.5,
                py: 1.3,
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.65)',
                fontWeight: 700,
                textTransform: 'none',
                '&:hover': {
                  borderColor: '#fff',
                  bgcolor: 'rgba(255,255,255,0.1)',
                },
              }}
            >
              My Shortlist
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Booking process */}
      <Box
        sx={{
          px: { xs: 2, md: 5 },
          mt: { xs: 3, md: 4 },
        }}
      >
        <Box
          sx={{
            maxWidth: 1250,
            mx: 'auto',
            p: { xs: 2, md: 3 },
            borderRadius: 3,
            bgcolor: '#fff',
            border: '1px solid #F1DCE7',
            boxShadow: '0 8px 28px rgba(84,32,68,0.05)',
          }}
        >
          <Typography
            sx={{
              textAlign: 'center',
              fontWeight: 800,
              color: '#542044',
              fontSize: { xs: 19, md: 23 },
              mb: 3,
            }}
          >
            Book Your Decoration in 3 Simple Steps
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: 'repeat(3, minmax(0, 1fr))',
              },
              gap: 2,
            }}
          >
            {[
              {
                number: '01',
                title: 'Choose a Package',
                description:
                  'Browse photos, compare package prices and select your favourite design.',
                icon: <ShoppingBagOutlinedIcon />,
              },
              {
                number: '02',
                title: 'Customise Your Package',
                description:
                  'Adjust available services, add extras and enter your event details.',
                icon: <EventAvailableOutlinedIcon />,
              },
              {
                number: '03',
                title: 'Book & Pay Online',
                description:
                  'Review your total, make a secure payment and confirm your booking.',
                icon: <PaymentsOutlinedIcon />,
              },
            ].map((step) => (
              <Box
                key={step.number}
                sx={{
                  display: 'flex',
                  gap: 2,
                  alignItems: 'flex-start',
                  p: 2,
                  borderRadius: 2,
                  bgcolor: '#FFF8FB',
                }}
              >
                <Box
                  sx={{
                    flexShrink: 0,
                    width: 46,
                    height: 46,
                    borderRadius: 2,
                    display: 'grid',
                    placeItems: 'center',
                    color: '#A52B70',
                    bgcolor: '#FCE7F0',
                  }}
                >
                  {step.icon}
                </Box>

                <Box>
                  <Typography
                    sx={{
                      fontSize: 11,
                      fontWeight: 900,
                      color: '#C43D86',
                      letterSpacing: 1,
                    }}
                  >
                    STEP {step.number}
                  </Typography>

                  <Typography
                    sx={{
                      fontWeight: 800,
                      color: '#542044',
                      mt: 0.3,
                    }}
                  >
                    {step.title}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      mt: 0.5,
                      color: '#74616D',
                      lineHeight: 1.6,
                    }}
                  >
                    {step.description}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Package catalogue */}
      <Box
        id="decoration-packages"
        sx={{
          px: { xs: 2, md: 5 },
          mt: 5,
          maxWidth: 1450,
          mx: 'auto',
        }}
      >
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
            <Typography
              sx={{
                color: '#A52B70',
                fontWeight: 800,
                fontSize: 12,
                letterSpacing: 1.5,
                textTransform: 'uppercase',
              }}
            >
              Find Your Perfect Setup
            </Typography>

            <Typography
              component="h2"
              sx={{
                fontSize: { xs: 25, md: 32 },
                fontWeight: 900,
                color: '#542044',
                mt: 0.5,
              }}
            >
              {showShortlistOnly
                ? 'Your Shortlisted Packages'
                : 'Available Decoration Packages'}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Select any package to view its details and book online.
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              gap: 1,
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <Chip
              icon={<ShoppingBagOutlinedIcon />}
              label={`${showShortlistOnly ? shortlist.length : gallery.length} packages`}
              sx={{
                bgcolor: '#FCE7F0',
                color: '#79245E',
                fontWeight: 700,
              }}
            />

            <Button
              variant={showShortlistOnly ? 'contained' : 'outlined'}
              startIcon={<FavoriteIcon />}
              onClick={() => setShowShortlistOnly((current) => !current)}
              disabled={shortlistLoading}
              sx={{
                borderColor: '#A52B70',
                color: showShortlistOnly ? '#fff' : '#A52B70',
                bgcolor: showShortlistOnly ? '#A52B70' : '#fff',
                fontWeight: 700,
                textTransform: 'none',
                '&:hover': {
                  bgcolor: showShortlistOnly ? '#7B2D62' : '#FFF0F6',
                },
              }}
            >
              {showShortlistOnly ? 'All Packages' : 'My Shortlist'}
            </Button>
          </Box>
        </Box>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 3 }}
            onClose={() => setError('')}
          >
            {error}
          </Alert>
        )}

        {shortlistError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {shortlistError}
          </Alert>
        )}

        {/* Corrected loading condition */}
        {(showShortlistOnly ? shortlistLoading : loading) ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress sx={{ color: '#A52B70' }} />
          </Box>
        ) : visibleGallery.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              px: 2,
              bgcolor: '#fff',
              borderRadius: 3,
              border: '1px dashed #E7B9CF',
            }}
          >
            <ShoppingBagOutlinedIcon
              sx={{ fontSize: 48, color: '#C43D86', mb: 1 }}
            />

            <Typography
              variant="h6"
              sx={{ fontWeight: 800, color: '#542044' }}
            >
              {showShortlistOnly
                ? 'No shortlisted packages yet'
                : 'No packages available yet'}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              {showShortlistOnly
                ? 'Browse the packages and add your favourites to your shortlist.'
                : `There are currently no active packages for this ${occasionLabel.toLowerCase()}.`}
            </Typography>

            {showShortlistOnly && (
              <Button
                variant="contained"
                onClick={() => setShowShortlistOnly(false)}
                sx={{
                  mt: 2,
                  bgcolor: '#A52B70',
                  '&:hover': { bgcolor: '#7B2D62' },
                }}
              >
                Browse Packages
              </Button>
            )}
          </Box>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                lg: 'repeat(3, minmax(0, 1fr))',
              },
              gap: 3,
              alignItems: 'stretch',
            }}
          >
            {visibleGallery.map((item) => {
              const isImage = item.mediaType === 'image';
              const isShortlisted = shortlistedIds.includes(item._id);
              const isUpdating = updatingIds.includes(item._id);
              const isSelecting = selectingPackageId === item._id;
              const packageItems = item.packageItems || [];

              const includedServices = packageItems.filter(
                (service) => service.isIncluded,
              );

              const optionalServices = packageItems.filter(
                (service) => !service.isIncluded,
              );

              return (
                <Card
                  key={item._id}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    borderRadius: 3,
                    bgcolor: '#fff',
                    border: '1px solid #F0DCE6',
                    boxShadow: '0 5px 22px rgba(84,32,68,0.06)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 14px 32px rgba(84,32,68,0.13)',
                    },
                  }}
                >
                  <Box sx={{ position: 'relative' }}>
                    {isImage ? (
                      <CardMedia
                        component="img"
                        image={item.mediaUrl}
                        alt={item.title}
                        onClick={() => setPreviewImage(item)}
                        sx={{
                          height: 245,
                          width: '100%',
                          objectFit: 'cover',
                          cursor: 'zoom-in',
                        }}
                      />
                    ) : (
                      <Box
                        component="video"
                        src={item.mediaUrl}
                        poster={item.thumbnailUrl}
                        controls
                        preload="metadata"
                        sx={{
                          width: '100%',
                          height: 245,
                          objectFit: 'cover',
                          display: 'block',
                          bgcolor: '#191019',
                        }}
                      />
                    )}

                    {/* Expand image button */}
                    {isImage && (
                      <IconButton
                        aria-label={`Expand ${item.title} image`}
                        title="View full image"
                        onClick={() => setPreviewImage(item)}
                        sx={{
                          position: 'absolute',
                          right: 58,
                          top: 9,
                          color: '#542044',
                          bgcolor: 'rgba(255,255,255,0.95)',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                          '&:hover': {
                            bgcolor: '#fff',
                            transform: 'scale(1.06)',
                          },
                        }}
                      >
                        <OpenInFullIcon />
                      </IconButton>
                    )}

                    <Chip
                      icon={<CheckCircleIcon />}
                      label="Ready to Book"
                      sx={{
                        position: 'absolute',
                        top: 12,
                        left: 12,
                        bgcolor: '#fff',
                        color: '#24764B',
                        fontWeight: 800,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                      }}
                    />

                    <IconButton
                      onClick={() => void handleShortlist(item)}
                      disabled={isUpdating || shortlistLoading}
                      aria-label={
                        isShortlisted
                          ? 'Remove from shortlist'
                          : 'Add to shortlist'
                      }
                      sx={{
                        position: 'absolute',
                        top: 9,
                        right: 9,
                        bgcolor: '#fff',
                        color: isShortlisted ? '#D12D75' : '#7B2D62',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                        '&:hover': {
                          bgcolor: '#FFF0F6',
                        },
                      }}
                    >
                      {isShortlisted ? (
                        <FavoriteIcon />
                      ) : (
                        <FavoriteBorderIcon />
                      )}
                    </IconButton>

                    <Box
                      sx={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        px: 2,
                        py: 1.5,
                        color: '#fff',
                        background:
                          'linear-gradient(transparent, rgba(30,10,25,0.8))',
                        pointerEvents: 'none',
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, color: '#FFE6F0' }}
                      >
                        {formatThemeName(item.theme || theme || '')}
                      </Typography>
                    </Box>
                  </Box>

                  <CardContent
                    sx={{
                      p: 2.5,
                      display: 'flex',
                      flexDirection: 'column',
                      flexGrow: 1,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 0.75,
                        flexWrap: 'wrap',
                        mb: 1.5,
                      }}
                    >
                      <Chip
                        size="small"
                        label={
                          categoryLabels[item.category] || item.category
                        }
                        sx={{
                          bgcolor: '#FCEAF2',
                          color: '#7B2D62',
                          fontWeight: 700,
                        }}
                      />

                      <Chip
                        size="small"
                        variant="outlined"
                        label={
                          occasionLabels[item.occasion as EventOccasion] ||
                          formatThemeName(item.occasion)
                        }
                        sx={{
                          borderColor: '#E7B9CF',
                          color: '#7B2D62',
                        }}
                      />
                    </Box>

                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 900,
                        color: '#542044',
                        lineHeight: 1.3,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {item.title}
                    </Typography>

                    {item.description && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mt: 1,
                          lineHeight: 1.65,
                          whiteSpace: 'pre-wrap',
                        }}
                      >
                        {item.description}
                      </Typography>
                    )}

                    <Box
                      sx={{
                        mt: 2,
                        p: 2,
                        borderRadius: 2,
                        bgcolor: '#FFF3F8',
                        border: '1px solid #F7DCE8',
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          color: '#7B2D62',
                          fontWeight: 800,
                          letterSpacing: 0.5,
                        }}
                      >
                        PACKAGE PRICE
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: 30,
                          lineHeight: 1.3,
                          fontWeight: 900,
                          color: '#A52B70',
                        }}
                      >
                        {formatCurrency(getPackageTotal(item))}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Package price before any optional extras
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Typography
                      sx={{
                        fontWeight: 800,
                        color: '#542044',
                        mb: 1.5,
                      }}
                    >
                      What's Included
                    </Typography>

                    {includedServices.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        Package services are available on request.
                      </Typography>
                    ) : (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 1.2,
                        }}
                      >
                        {includedServices.map((service, index) => (
                          <Box
                            key={service._id || `${service.itemName}-${index}`}
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              gap: 1.5,
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                gap: 1,
                                minWidth: 0,
                              }}
                            >
                              <CheckCircleIcon
                                sx={{
                                  fontSize: 17,
                                  color: '#36936B',
                                  mt: 0.2,
                                }}
                              />

                              <Box>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: 600,
                                    color: '#493542',
                                  }}
                                >
                                  {service.itemName}
                                </Typography>

                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  {service.quantity} {service.unit}
                                </Typography>
                              </Box>
                            </Box>

                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 700,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {formatCurrency(
                                service.quantity * service.unitPrice,
                              )}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    )}

                    {optionalServices.length > 0 && (
                      <Box sx={{ mt: 2 }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 800,
                            color: '#7B2D62',
                            mb: 1,
                          }}
                        >
                          Optional Extras
                        </Typography>

                        {optionalServices.map((service, index) => (
                          <Box
                            key={service._id || `${service.itemName}-${index}`}
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              gap: 1,
                              mb: 1,
                            }}
                          >
                            <Typography
                              variant="body2"
                              color="text.secondary"
                            >
                              {service.itemName}
                            </Typography>

                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
                            >
                              {formatCurrency(service.unitPrice)}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    )}

                    <Box sx={{ mt: 'auto' }}>
                      <Divider sx={{ my: 2 }} />

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        Provided by {getOrganizerName(item)}
                      </Typography>

                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 1.2,
                          mt: 2,
                        }}
                      >
                        <Button
                          variant="contained"
                          fullWidth
                          startIcon={<ShoppingBagOutlinedIcon />}
                          onClick={() => void handleSelectPackage(item)}
                          disabled={!isImage || selectingPackageId !== null}
                          sx={{
                            py: 1.3,
                            bgcolor: '#A52B70',
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: 14,
                            textTransform: 'none',
                            '&:hover': {
                              bgcolor: '#7B2D62',
                            },
                          }}
                        >
                          {isSelecting ? (
                            <CircularProgress size={21} color="inherit" />
                          ) : (
                            'Book This Package'
                          )}
                        </Button>

                        <Button
                          variant="outlined"
                          fullWidth
                          startIcon={<EditOutlinedIcon />}
                          onClick={() => openCustomisation(item)}
                          disabled={
                            !isImage ||
                            packageItems.length === 0 ||
                            selectingPackageId !== null
                          }
                          sx={{
                            py: 1.15,
                            color: '#A52B70',
                            borderColor: '#DDA9C2',
                            fontWeight: 800,
                            textTransform: 'none',
                            '&:hover': {
                              bgcolor: '#FFF3F8',
                              borderColor: '#A52B70',
                            },
                          }}
                        >
                          Customise & Book
                        </Button>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        )}
      </Box>

      {/* Expanded package image dialog */}
      <Dialog
        open={Boolean(previewImage)}
        onClose={() => setPreviewImage(null)}
        maxWidth="lg"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              bgcolor: '#1B1018',
              borderRadius: 2,
              overflow: 'hidden',
            },
          },
        }}
      >
        {previewImage && (
          <>
            <DialogTitle
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                color: '#fff',
                bgcolor: '#1B1018',
                pr: 1.5,
              }}
            >
              <Typography
                component="div"
                sx={{
                  fontWeight: 800,
                  color: '#fff',
                  overflowWrap: 'anywhere',
                }}
              >
                {previewImage.title}
              </Typography>

              <IconButton
                onClick={() => setPreviewImage(null)}
                aria-label="Close image preview"
                sx={{
                  color: '#fff',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.12)',
                  },
                }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>

            <DialogContent
              sx={{
                p: { xs: 1, sm: 2 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: '#1B1018',
              }}
            >
              <Box
                component="img"
                src={previewImage.mediaUrl}
                alt={previewImage.title}
                sx={{
                  display: 'block',
                  width: '100%',
                  maxHeight: {
                    xs: '65vh',
                    sm: '75vh',
                    md: '80vh',
                  },
                  objectFit: 'contain',
                  borderRadius: 1,
                }}
              />
            </DialogContent>

            <DialogActions
              sx={{
                bgcolor: '#1B1018',
                px: 2,
                pb: 2,
              }}
            >
              <Button
                onClick={() => setPreviewImage(null)}
                variant="contained"
                sx={{
                  bgcolor: '#A52B70',
                  fontWeight: 700,
                  textTransform: 'none',
                  '&:hover': {
                    bgcolor: '#7B2D62',
                  },
                }}
              >
                Close Preview
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Package customisation dialog */}
      <Dialog
        open={Boolean(customisingPackage)}
        onClose={closeCustomisation}
        fullWidth
        maxWidth="sm"
      >
        {customisingPackage && (
          <>
            <DialogTitle
              sx={{
                fontWeight: 900,
                color: '#542044',
                borderBottom: '1px solid #F1DCE7',
              }}
            >
              Customise Your Package

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                {customisingPackage.title}
              </Typography>
            </DialogTitle>

            <DialogContent dividers>
              <Alert severity="info" sx={{ mb: 2 }}>
                Select the services you want and adjust quantities where
                permitted. Prices are set by the organiser.
              </Alert>

              {(customisingPackage.packageItems || []).map(
                (service, index) => {
                  const key = getPackageItemKey(service, index);
                  const isSelected =
                    customSelections[key] ?? service.isIncluded;
                  const quantity =
                    customQuantities[key] ?? service.quantity;

                  return (
                    <Box
                      key={key}
                      sx={{
                        py: 2,
                        borderBottom:
                          index !==
                          (customisingPackage.packageItems || []).length - 1
                            ? '1px solid'
                            : 'none',
                        borderColor: 'divider',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: 2,
                        }}
                      >
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={isSelected}
                                disabled={!service.isRemovable}
                                onChange={(event) =>
                                  handleServiceSelection(
                                    key,
                                    event.target.checked,
                                  )
                                }
                                color="secondary"
                              />
                            }
                            label={
                              <Typography sx={{ fontWeight: 700 }}>
                                {service.itemName}
                              </Typography>
                            }
                          />

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ ml: 4 }}
                          >
                            {formatCurrency(service.unitPrice)} per{' '}
                            {service.unit}
                          </Typography>

                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: 'block', ml: 4, mt: 0.5 }}
                          >
                            {!service.isRemovable
                              ? 'Required service'
                              : service.isIncluded
                                ? 'Included in original package'
                                : 'Optional service'}
                          </Typography>
                        </Box>

                        <Box sx={{ minWidth: 110 }}>
                          {service.isQuantityEditable ? (
                            <TextField
                              label="Quantity"
                              type="number"
                              size="small"
                              fullWidth
                              value={quantity}
                              disabled={!isSelected}
                              onChange={(event) =>
                                handleQuantityChange(
                                  key,
                                  event.target.value,
                                  service.minQuantity,
                                  service.maxQuantity,
                                )
                              }
                              slotProps={{
                                htmlInput: {
                                  min: service.minQuantity,
                                  max: service.maxQuantity,
                                  step: 1,
                                },
                              }}
                            />
                          ) : (
                            <Typography
                              variant="body2"
                              sx={{ textAlign: 'right', mt: 1 }}
                            >
                              Qty: {quantity}
                            </Typography>
                          )}
                        </Box>
                      </Box>

                      {isSelected && (
                        <Typography
                          variant="body2"
                          sx={{
                            textAlign: 'right',
                            fontWeight: 700,
                            color: '#7B2D62',
                            mt: 1,
                          }}
                        >
                          {formatCurrency(service.unitPrice * quantity)}
                        </Typography>
                      )}
                    </Box>
                  );
                },
              )}

              <Divider sx={{ my: 2 }} />

              <Typography
                variant="h6"
                sx={{ fontWeight: 800, color: '#542044', mb: 1 }}
              >
                Add Additional Services
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2 }}
              >
                Add extra services to your decoration package.
              </Typography>

              {servicesLoading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={20} />
                  <Typography variant="body2" color="text.secondary">
                    Loading services...
                  </Typography>
                </Box>
              ) : servicesError ? (
                <Alert severity="error">{servicesError}</Alert>
              ) : availableServices.length === 0 ? (
                <Alert severity="info">
                  No additional services are currently available.
                </Alert>
              ) : (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: 1,
                  }}
                >
                  <FormControl fullWidth size="small">
                    <InputLabel id="additional-service-label">
                      Select Service
                    </InputLabel>

                    <Select
                      labelId="additional-service-label"
                      value={selectedServiceId}
                      label="Select Service"
                      onChange={(event) =>
                        setSelectedServiceId(event.target.value)
                      }
                    >
                      {availableServices
                        .filter(
                          (service) =>
                            !additionalServices.some(
                              (added) => added._id === service._id,
                            ),
                        )
                        .map((service) => (
                          <MenuItem key={service._id} value={service._id}>
                            {service.serviceName} —{' '}
                            {formatCurrency(getCatalogueServicePrice(service))}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>

                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleAddAdditionalService}
                    disabled={!selectedServiceId}
                    sx={{
                      minWidth: { sm: 130 },
                      bgcolor: '#A52B70',
                      '&:hover': { bgcolor: '#7B2D62' },
                    }}
                  >
                    Add
                  </Button>
                </Box>
              )}

              {additionalServices.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography sx={{ fontWeight: 800, mb: 1 }}>
                    Added Services
                  </Typography>

                  {additionalServices.map((service) => (
                    <Box
                      key={service._id}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                        p: 1.5,
                        mb: 1,
                        border: '1px solid #F0DCE6',
                        borderRadius: 2,
                      }}
                    >
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {service.serviceName}
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                          {formatCurrency(getCatalogueServicePrice(service))}
                        </Typography>
                      </Box>

                      <IconButton
                        color="error"
                        onClick={() =>
                          handleRemoveAdditionalService(service._id)
                        }
                        aria-label={`Remove ${service.serviceName}`}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  ))}
                </Box>
              )}

              {customisationError && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  {customisationError}
                </Alert>
              )}

              <Box
                sx={{
                  mt: 3,
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: '#FFF3F8',
                  border: '1px solid #F5D7E5',
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ color: '#7B2D62', fontWeight: 800 }}
                >
                  YOUR CUSTOMISED PACKAGE TOTAL
                </Typography>

                <Typography
                  sx={{
                    fontSize: 32,
                    color: '#A52B70',
                    fontWeight: 900,
                  }}
                >
                  {formatCurrency(getCustomisedTotal())}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  The final payable amount will be confirmed by the server
                  when your package is saved.
                </Typography>
              </Box>
            </DialogContent>

            <DialogActions
              sx={{
                p: 2,
                borderTop: '1px solid #F1DCE7',
                flexWrap: 'wrap',
              }}
            >
              <Button
                onClick={closeCustomisation}
                color="inherit"
                disabled={savingCustomization}
              >
                Cancel
              </Button>

              <Button
                variant="contained"
                onClick={() => void handleUpdatePackage()}
                disabled={savingCustomization}
                startIcon={
                  savingCustomization ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <ShoppingBagOutlinedIcon />
                  )
                }
                sx={{
                  bgcolor: '#A52B70',
                  fontWeight: 800,
                  '&:hover': { bgcolor: '#7B2D62' },
                }}
              >
                {savingCustomization
                  ? 'Saving Package...'
                  : 'Continue to Booking'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}

export default CustomerThemeGalleryPage;
