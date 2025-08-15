# Ganesh Festival Web App

A fully responsive React.js web application for managing and displaying Ganesh Festival Mandals and Advertisements. Built with modern web technologies and featuring a beautiful, animated UI.

## 🚀 Features

### Public Features
- **Home Page**: Display all Ganesh Mandals in an attractive card layout
- **Mandal Details**: Detailed view of individual mandals with image sliders
- **Search Functionality**: Search mandals by name or area
- **Like & View System**: Interactive like buttons and view counters
- **Advertisement Sliders**: Auto-scrolling advertisements in multiple orientations
- **Responsive Design**: Fully mobile, tablet, and desktop responsive
- **Smooth Animations**: Beautiful transitions using Framer Motion

### Admin Dashboard
- **Mandal Management**: Create, edit, and delete mandals
- **Event Management**: Add multiple events with dates and descriptions
- **Image Upload**: Multiple image upload with preview
- **Search & Pagination**: Advanced search and pagination for large datasets
- **Real-time Updates**: Instant updates to the public interface

### Advertiser Dashboard
- **Advertisement Management**: Create, edit, and delete advertisements
- **Image Management**: Upload multiple images for advertisements
- **Search & Filter**: Find and manage advertisements efficiently

## 🛠️ Tech Stack

- **Frontend**: React.js 18
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Animations**: Framer Motion
- **Icons**: React Icons
- **Sliders**: React Slick
- **HTTP Client**: Axios
- **State Management**: React Hooks

## 🎨 Design Features

- **Festival Theme**: Orange, maroon, and gold color scheme
- **Modern UI**: Clean, professional design with subtle gradients
- **Smooth Animations**: Hover effects, page transitions, and micro-interactions
- **Mobile-First**: Responsive design that works on all devices
- **Accessibility**: Proper contrast ratios and keyboard navigation

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ganesh-festival-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔐 Authentication

### Demo Credentials

**Admin Login:**
- Username: `admin`
- Password: `admin123`

**Advertiser Login:**
- Username: `advertiser`
- Password: `advertiser123`

## 📱 Pages & Routes

### Public Routes
- `/` - Home page with mandal listings
- `/login` - Authentication page
- `/mandal/:id` - Individual mandal details

### Protected Routes
- `/admin/dashboard` - Admin management panel
- `/advertiser/dashboard` - Advertiser management panel

## 🎯 Key Components

### Reusable Components
- `MandalCard` - Display mandal information in card format
- `MandalSlider` - Image slider for mandal photos
- `AdvertisementSlider` - Auto-scrolling advertisement display
- `LikeButton` - Interactive like functionality
- `ViewCounter` - Display view counts

### Pages
- `Home` - Main landing page with mandal listings
- `Login` - Authentication page for admin/advertiser
- `MandalDetails` - Detailed mandal information
- `AdminDashboard` - Mandal management interface
- `AdvertiserDashboard` - Advertisement management interface

## 🔧 Configuration

### API Configuration
The app is currently using dummy data for development. To connect to a real backend:

1. Update the `API_BASE_URL` in `src/services/api.js`
2. Uncomment the actual API calls in the service functions
3. Comment out the dummy data returns

### Tailwind Configuration
Custom festival colors and animations are defined in `tailwind.config.js`:
- `festival-orange`: #FF6B35
- `festival-maroon`: #8B0000
- `festival-gold`: #FFD700
- `festival-dark`: #2D1B1B
- `festival-light`: #FFF8E1

## 📊 Data Structure

### Mandal Object
```javascript
{
  id: number,
  name: string,
  area: string,
  address: string,
  description: string,
  images: string[],
  events: [
    {
      id: number,
      date: string,
      description: string
    }
  ],
  viewCount: number,
  likeCount: number,
  isLiked: boolean
}
```

### Advertisement Object
```javascript
{
  id: number,
  name: string,
  address: string,
  images: string[]
}
```

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Netlify/Vercel
1. Push your code to GitHub
2. Connect your repository to Netlify/Vercel
3. Set build command: `npm run build`
4. Set publish directory: `build`

## 🔮 Future Enhancements

- [ ] Real-time notifications
- [ ] User registration system
- [ ] Advanced filtering options
- [ ] Social media integration
- [ ] Push notifications
- [ ] Offline support
- [ ] Multi-language support
- [ ] Analytics dashboard

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.

---

**Built with ❤️ for the Ganesh Festival Community**
