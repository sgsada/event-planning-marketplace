
import {
    Box,
    Button,
    Container,
    Typography,
    Card,
    CardContent,
} from '@mui/material';

import {
    ArrowForward,
    Celebration,
    CakeOutlined,
    FavoriteBorder,
    AutoAwesome,
    EventAvailable,
} from '@mui/icons-material';

import { Link } from 'react-router-dom';

const birthdayDecorations = [
    {
        title: 'Balloon Decorations',
        description: 'Beautiful balloon arches and creative birthday backdrops.',
        image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=85',
    },
    {
        title: 'Kids Birthday Themes',
        description: 'Colourful and fun decorations for unforgettable celebrations.',
        image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=900&q=85',
    },
    {
        title: 'Luxury Birthday Setup',
        description: 'Elegant birthday stages and premium party decorations.',
        image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=85',
    },
    {
        title: 'Outdoor Birthday Parties',
        description: 'Celebrate outdoors with beautiful lights and decorations.',
        image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=85',
    },
];

const eventCategories = [
    {
        title: 'Birthdays',
        description: 'Make every birthday special.',
        icon: <CakeOutlined sx={{ fontSize: 36 }} />,
        color: '#fff0e8',
        iconColor: '#ef8246',
    },
    {
        title: 'Weddings',
        description: 'Celebrate your beautiful beginning.',
        icon: <FavoriteBorder sx={{ fontSize: 36 }} />,
        color: '#fcecf2',
        iconColor: '#d75b8a',
    },
    {
        title: 'Engagements',
        description: 'Create memorable moments.',
        icon: <Celebration sx={{ fontSize: 36 }} />,
        color: '#f0edff',
        iconColor: '#8065d8',
    },
    {
        title: 'Corporate Events',
        description: 'Professional event experiences.',
        icon: <EventAvailable sx={{ fontSize: 36 }} />,
        color: '#e8f3ff',
        iconColor: '#347ed0',
    },
];

function HomePage() {
    return (
        <Box sx={{ width: '100%', overflow: 'hidden' }}>

            {/* HERO SECTION */}
            <Box
                sx={{
                    minHeight: { xs: 560, md: 650 },
                    display: 'flex',
                    alignItems: 'center',
                    position: 'relative',
                    backgroundImage: `
                        linear-gradient(
                            90deg,
                            rgba(13, 22, 48, 0.88),
                            rgba(13, 22, 48, 0.48)
                        ),
                        url("https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=2000&q=90")
                    `,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                <Container maxWidth="lg">
                    <Box sx={{ maxWidth: 720, py: 8 }}>
                        <Box
                            sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 1,
                                px: 2,
                                py: 1,
                                mb: 3,
                                borderRadius: 10,
                                backgroundColor: 'rgba(255,255,255,0.16)',
                                color: '#fff',
                            }}
                        >
                            <AutoAwesome sx={{ fontSize: 18 }} />
                            <Typography component="div" sx={{ fontSize: 13, fontWeight: 600 }}>
                                Your celebrations, beautifully planned
                            </Typography>
                        </Box>

                        <Typography
                            component="div"
                            sx={{
                                fontSize: { xs: 42, sm: 54, md: 68 },
                                fontWeight: 800,
                                color: '#fff',
                                lineHeight: 1.12,
                                mb: 2,
                            }}
                        >
                            Make Every
                            <Box component="span" sx={{ display: 'block', color: '#70c5ff' }}>
                                Celebration
                            </Box>
                            Unforgettable
                        </Typography>

                        <Typography
                            component="div"
                            sx={{
                                fontSize: { xs: 16, md: 19 },
                                lineHeight: 1.8,
                                color: 'rgba(255,255,255,0.9)',
                                maxWidth: 600,
                                mb: 4,
                            }}
                        >
                            Discover beautiful decorations, explore creative
                            event themes and connect with professional event
                            organisers to bring your dream celebration to life.
                        </Typography>

                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                            <Button
                                component="a"
                                href="#birthday-decorations"
                                variant="contained"
                                size="large"
                                endIcon={<ArrowForward />}
                                sx={{
                                    px: 4,
                                    py: 1.7,
                                    borderRadius: 2,
                                    fontWeight: 700,
                                    textTransform: 'none',
                                    backgroundColor: '#1769ed',
                                    '&:hover': {
                                        backgroundColor: '#0954ce',
                                    },
                                }}
                            >
                                Explore Decorations
                            </Button>

                            <Button
                                component={Link}
                                to="/register"
                                variant="outlined"
                                size="large"
                                sx={{
                                    px: 4,
                                    py: 1.7,
                                    borderRadius: 2,
                                    color: '#fff',
                                    borderColor: '#fff',
                                    fontWeight: 700,
                                    textTransform: 'none',
                                    '&:hover': {
                                        borderColor: '#70c5ff',
                                        backgroundColor: 'rgba(255,255,255,0.1)',
                                    },
                                }}
                            >
                                Get Started
                            </Button>
                        </Box>
                    </Box>
                </Container>
            </Box>

            {/* INTRODUCTION */}
            <Box sx={{ py: { xs: 6, md: 8 }, backgroundColor: '#fff' }}>
                <Container maxWidth="lg">
                    <Box sx={{ textAlign: 'center', maxWidth: 750, mx: 'auto' }}>
                        <Typography
                            component="div"
                            sx={{
                                color: '#1769ed',
                                fontWeight: 700,
                                fontSize: 14,
                                mb: 1,
                                letterSpacing: 1,
                                textTransform: 'uppercase',
                            }}
                        >
                            Welcome to Event Marketplace
                        </Typography>

                        <Typography
                            component="div"
                            sx={{
                                fontSize: { xs: 29, md: 40 },
                                fontWeight: 800,
                                color: '#172554',
                                mb: 2,
                            }}
                        >
                            Everything You Need for a Perfect Celebration
                        </Typography>

                        <Typography
                            component="div"
                            sx={{
                                color: '#64748b',
                                fontSize: 16,
                                lineHeight: 1.8,
                            }}
                        >
                            From beautiful birthday decorations to elegant
                            wedding setups, discover inspiration and find
                            professional organisers for your special occasions.
                        </Typography>
                    </Box>
                </Container>
            </Box>

            {/* BIRTHDAY DECORATIONS */}
            <Box
                id="birthday-decorations"
                sx={{
                    py: { xs: 6, md: 9 },
                    backgroundColor: '#f5f8ff',
                    scrollMarginTop: 80,
                }}
            >
                <Container maxWidth="lg">
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: { xs: 'flex-start', md: 'flex-end' },
                            flexDirection: { xs: 'column', md: 'row' },
                            gap: 2,
                            mb: 5,
                        }}
                    >
                        <Box>
                            <Typography
                                component="div"
                                sx={{
                                    color: '#1769ed',
                                    fontWeight: 700,
                                    fontSize: 14,
                                    mb: 1,
                                }}
                            >
                                BIRTHDAY INSPIRATION
                            </Typography>

                            <Typography
                                component="div"
                                sx={{
                                    fontSize: { xs: 28, md: 38 },
                                    fontWeight: 800,
                                    color: '#172554',
                                }}
                            >
                                Birthday Decorations
                            </Typography>

                            <Typography
                                component="div"
                                sx={{ color: '#64748b', mt: 1 }}
                            >
                                Find the perfect decoration for your celebration.
                            </Typography>
                        </Box>

                        <Button
                            component={Link}
                            to="/register"
                            endIcon={<ArrowForward />}
                            sx={{
                                fontWeight: 700,
                                textTransform: 'none',
                            }}
                        >
                            Explore More
                        </Button>
                    </Box>

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: 'repeat(2, 1fr)',
                                lg: 'repeat(4, 1fr)',
                            },
                            gap: 3,
                        }}
                    >
                        {birthdayDecorations.map((item) => (
                            <Card
                                key={item.title}
                                elevation={0}
                                sx={{
                                    borderRadius: 3,
                                    overflow: 'hidden',
                                    backgroundColor: '#fff',
                                    border: '1px solid #edf0f7',
                                    transition: '0.3s',
                                    '&:hover': {
                                        transform: 'translateY(-7px)',
                                        boxShadow: '0 15px 35px rgba(30,50,90,0.13)',
                                    },
                                }}
                            >
                                <Box
                                    component="img"
                                    src={item.image}
                                    alt={item.title}
                                    loading="lazy"
                                    sx={{
                                        width: '100%',
                                        height: 230,
                                        objectFit: 'cover',
                                        display: 'block',
                                    }}
                                />

                                <CardContent sx={{ p: 2.5 }}>
                                    <Typography
                                        component="div"
                                        sx={{
                                            fontSize: 18,
                                            fontWeight: 700,
                                            color: '#172554',
                                            mb: 1,
                                        }}
                                    >
                                        {item.title}
                                    </Typography>

                                    <Typography
                                        component="div"
                                        sx={{
                                            fontSize: 14,
                                            lineHeight: 1.7,
                                            color: '#64748b',
                                        }}
                                    >
                                        {item.description}
                                    </Typography>

                                    <Button
                                        component={Link}
                                        to="/register"
                                        endIcon={<ArrowForward />}
                                        sx={{
                                            mt: 2,
                                            p: 0,
                                            fontWeight: 700,
                                            textTransform: 'none',
                                        }}
                                    >
                                        Get Started
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </Box>
                </Container>
            </Box>

            {/* EVENT CATEGORIES */}
            <Box sx={{ py: { xs: 6, md: 9 }, backgroundColor: '#fff' }}>
                <Container maxWidth="lg">
                    <Box sx={{ textAlign: 'center', mb: 5 }}>
                        <Typography
                            component="div"
                            sx={{
                                color: '#1769ed',
                                fontSize: 14,
                                fontWeight: 700,
                                mb: 1,
                            }}
                        >
                            EXPLORE CELEBRATIONS
                        </Typography>

                        <Typography
                            component="div"
                            sx={{
                                fontSize: { xs: 28, md: 38 },
                                fontWeight: 800,
                                color: '#172554',
                            }}
                        >
                            Find Events for Every Occasion
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: 'repeat(2, 1fr)',
                                md: 'repeat(4, 1fr)',
                            },
                            gap: 2.5,
                        }}
                    >
                        {eventCategories.map((category) => (
                            <Card
                                key={category.title}
                                component={Link}
                                to="/register"
                                elevation={0}
                                sx={{
                                    textDecoration: 'none',
                                    border: '1px solid #edf0f7',
                                    borderRadius: 3,
                                    p: { xs: 2, md: 3 },
                                    textAlign: 'center',
                                    transition: '0.3s',
                                    '&:hover': {
                                        transform: 'translateY(-5px)',
                                        boxShadow: '0 12px 30px rgba(30,50,90,0.1)',
                                    },
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 76,
                                        height: 76,
                                        borderRadius: '50%',
                                        backgroundColor: category.color,
                                        color: category.iconColor,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mx: 'auto',
                                        mb: 2,
                                    }}
                                >
                                    {category.icon}
                                </Box>

                                <Typography
                                    component="div"
                                    sx={{
                                        fontWeight: 700,
                                        fontSize: 17,
                                        color: '#172554',
                                        mb: 1,
                                    }}
                                >
                                    {category.title}
                                </Typography>

                                <Typography
                                    component="div"
                                    sx={{
                                        fontSize: 13,
                                        color: '#64748b',
                                        lineHeight: 1.6,
                                    }}
                                >
                                    {category.description}
                                </Typography>
                            </Card>
                        ))}
                    </Box>
                </Container>
            </Box>

            {/* CALL TO ACTION */}
            <Box
                sx={{
                    py: { xs: 7, md: 10 },
                    background: 'linear-gradient(120deg, #104db8, #1769ed, #398cf4)',
                }}
            >
                <Container maxWidth="md">
                    <Box sx={{ textAlign: 'center' }}>
                        <AutoAwesome
                            sx={{
                                fontSize: 45,
                                color: '#b9dcff',
                                mb: 2,
                            }}
                        />

                        <Typography
                            component="div"
                            sx={{
                                color: '#fff',
                                fontSize: { xs: 29, md: 42 },
                                fontWeight: 800,
                                mb: 2,
                            }}
                        >
                            Ready to Plan Your Dream Event?
                        </Typography>

                        <Typography
                            component="div"
                            sx={{
                                color: 'rgba(255,255,255,0.9)',
                                fontSize: 16,
                                lineHeight: 1.8,
                                mb: 4,
                            }}
                        >
                            Create your free customer account, explore event
                            inspiration and connect with professional organisers.
                        </Typography>

                        <Button
                            component={Link}
                            to="/register"
                            variant="contained"
                            size="large"
                            endIcon={<ArrowForward />}
                            sx={{
                                backgroundColor: '#fff',
                                color: '#1769ed',
                                px: 4,
                                py: 1.6,
                                borderRadius: 2,
                                fontWeight: 700,
                                textTransform: 'none',
                                '&:hover': {
                                    backgroundColor: '#eaf2ff',
                                },
                            }}
                        >
                            Create Your Account
                        </Button>
                    </Box>
                </Container>
            </Box>

        </Box>
    );
}

export default HomePage;
