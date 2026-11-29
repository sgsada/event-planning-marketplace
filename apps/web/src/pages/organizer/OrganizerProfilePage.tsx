
import { useEffect, useState, type FormEvent } from 'react';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import {
    createOrganizerProfile,
    getOrganizerProfile,
    updateOrganizerProfile,
    type BusinessCategory,
    type OrganizerProfilePayload,
} from '../../services/organizer.service';

const initialForm: OrganizerProfilePayload = {
    businessName: '',
    description: '',
    businessCategory: 'complete-planning',
    contactPerson: '',
    businessEmail: '',
    businessMobile: '',
    businessAddress: '',
    serviceAreas: [],
};

function OrganizerProfilePage() {
    const [formData, setFormData] =
        useState<OrganizerProfilePayload>(initialForm);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const profile = await getOrganizerProfile();

                setFormData({
                    businessName: profile.businessName,
                    description: profile.description || '',
                    businessCategory: profile.businessCategory,
                    contactPerson: profile.contactPerson,
                    businessEmail: profile.businessEmail,
                    businessMobile: profile.businessMobile,
                    businessAddress: profile.businessAddress,
                    serviceAreas: profile.serviceAreas || [],
                });

                setIsEditing(true);
            } catch {
                // A missing profile means the organizer needs to create one.
                setIsEditing(false);
            } finally {
                setLoading(false);
            }
        };

        void loadProfile();
    }, []);

    const handleChange = (
        field: keyof OrganizerProfilePayload,
        value: string,
    ) => {
        setFormData((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        setSaving(true);

        try {
            const payload: OrganizerProfilePayload = {
                ...formData,
                serviceAreas: formData.serviceAreas,
            };

            if (isEditing) {
                await updateOrganizerProfile(payload);
                setSuccess('Business profile updated successfully.');
            } else {
                await createOrganizerProfile(payload);
                setIsEditing(true);
                setSuccess('Business profile created successfully.');
            }
        } catch (err: unknown) {
            const message =
                typeof err === 'object' &&
                    err !== null &&
                    'response' in err &&
                    typeof err.response === 'object' &&
                    err.response !== null &&
                    'data' in err.response &&
                    typeof err.response.data === 'object' &&
                    err.response.data !== null &&
                    'message' in err.response.data
                    ? String(err.response.data.message)
                    : 'Unable to save your business profile. Please try again.';

            setError(message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Typography
                component="h1"
                variant="h4"
                sx={{ fontWeight: 700 }}
                gutterBottom
            >
                Business Profile
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
                Add your business details so customers can learn about your services.
            </Typography>

            <Paper sx={{ p: { xs: 2, sm: 4 }, borderRadius: 3 }}>
                <Box component="form" onSubmit={handleSubmit}>
                    <Stack spacing={3}>
                        {error && <Alert severity="error">{error}</Alert>}
                        {success && <Alert severity="success">{success}</Alert>}

                        <TextField
                            label="Business Name"
                            value={formData.businessName}
                            onChange={(event) =>
                                handleChange('businessName', event.target.value)
                            }
                            required
                            fullWidth
                        />

                        <TextField
                            label="Business Description"
                            value={formData.description}
                            onChange={(event) =>
                                handleChange('description', event.target.value)
                            }
                            multiline
                            rows={4}
                            fullWidth
                        />

                        <TextField
                            select
                            label="Business Category"
                            value={formData.businessCategory}
                            onChange={(event) =>
                                handleChange(
                                    'businessCategory',
                                    event.target.value as BusinessCategory,
                                )
                            }
                            required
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
                            label="Contact Person"
                            value={formData.contactPerson}
                            onChange={(event) =>
                                handleChange('contactPerson', event.target.value)
                            }
                            required
                            fullWidth
                        />

                        <TextField
                            label="Business Email"
                            type="email"
                            value={formData.businessEmail}
                            onChange={(event) =>
                                handleChange('businessEmail', event.target.value)
                            }
                            required
                            fullWidth
                        />

                        <TextField
                            label="Business Mobile"
                            value={formData.businessMobile}
                            onChange={(event) =>
                                handleChange('businessMobile', event.target.value)
                            }
                            required
                            fullWidth
                        />

                        <TextField
                            label="Business Address"
                            value={formData.businessAddress}
                            onChange={(event) =>
                                handleChange('businessAddress', event.target.value)
                            }
                            required
                            multiline
                            rows={2}
                            fullWidth
                        />

                        <TextField
                            label="Service Areas"
                            helperText="Enter areas separated by commas, for example: Mumbai, Thane, Kalyan"
                            value={formData.serviceAreas.join(', ')}
                            onChange={(event) =>
                                setFormData((previous) => ({
                                    ...previous,
                                    serviceAreas: event.target.value
                                        .split(',')
                                        .map((area) => area.trim())
                                        .filter(Boolean),
                                }))
                            }
                            fullWidth
                        />

                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            disabled={saving}
                            sx={{ alignSelf: 'flex-start', minWidth: 180 }}
                        >
                            {saving
                                ? 'Saving...'
                                : isEditing
                                    ? 'Update Profile'
                                    : 'Create Business Profile'}
                        </Button>
                    </Stack>
                </Box>
            </Paper>
        </Box>
    );
}

export default OrganizerProfilePage;
