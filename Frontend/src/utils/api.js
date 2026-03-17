/**
 * Mock API - Stores all data in localStorage
 * This allows the frontend to work without a backend
 */

// Helper to delay responses (simulate network delay)
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to get data from localStorage
const getStorage = (key, defaultValue = []) => {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch {
        return defaultValue;
    }
};

// Helper to save data to localStorage
const setStorage = (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
};

// Generate random token
const generateToken = () => {
    return 'mock_token_' + Math.random().toString(36).substring(2) + Date.now();
};

// Generate random OTP
const generateOTP = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
};

// Mock Users Storage
const getUsers = () => getStorage('hidaya_users', []);
const saveUsers = (users) => setStorage('hidaya_users', users);

// Mock Posts Storage  
const getPosts = () => getStorage('hidaya_posts', []);
const savePosts = (posts) => setStorage('hidaya_posts', posts);

// Initialize with sample posts if empty
const initializePosts = () => {
    const posts = getPosts();
    if (posts.length === 0) {
        const samplePosts = [
            {
                id: 1,
                user_id: 1,
                user_name: 'مسلم',
                user_photo: null,
                content: 'الحمد لله الذي بنعمته تتم الصالحات',
                media: null,
                created_at: new Date().toISOString(),
                comments: []
            },
            {
                id: 2,
                user_id: 1,
                user_name: 'مسلم',
                user_photo: null,
                content: 'لا إله إلا الله وحده لا شريك له',
                media: null,
                created_at: new Date().toISOString(),
                comments: []
            }
        ];
        savePosts(samplePosts);
    }
};

// Initialize posts on load
initializePosts();

// API Methods
const api = {
    // Token management
    token: null,
    
    setToken(newToken) {
        this.token = newToken;
        if (newToken) {
            localStorage.setItem('token', newToken);
        } else {
            localStorage.removeItem('token');
        }
    },
    
    getToken() {
        if (!this.token) {
            this.token = localStorage.getItem('token');
        }
        return this.token;
    },

    // Generic request method
    async request(method, endpoint, data = null) {
        await delay(300); // Simulate network delay
        
        // Remove leading slash if present
        const path = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
        
        switch (path) {
            case 'send-otp':
                return this.sendOtp(data);
            case 'register':
                return this.register(data);
            case 'login':
                return this.login(data);
            case 'me':
                return this.getMe();
            case 'profile':
                if (method === 'PUT') {
                    return this.updateProfile(data);
                }
                break;
            case 'posts':
                if (method === 'GET') {
                    return this.getPosts();
                } else if (method === 'POST') {
                    return this.createPost(data);
                }
                break;
            case 'logout':
                return this.logout();
            default:
                throw new Error(`Endpoint not found: ${endpoint}`);
        }
        
        throw new Error(`Method not supported: ${method} ${endpoint}`);
    },

    // Auth methods
    async sendOtp({ phone, email }) {
        await delay();
        
        // Generate and store OTP
        const otp = generateOTP();
        const otpData = { phone, email, otp, expiresAt: Date.now() + 5 * 60 * 1000 }; // 5 minutes
        localStorage.setItem('hidaya_otp', JSON.stringify(otpData));
        
        console.log('OTP Generated:', otp); // For testing
        
        return { 
            success: true, 
            otp: otp,
            message: 'OTP sent successfully'
        };
    },

    async register({ name, email, phone, age, birth, photo, otp }) {
        await delay();
        
        // Verify OTP
        const otpData = JSON.parse(localStorage.getItem('hidaya_otp') || '{}');
        if (!otpData.otp || otpData.otp !== otp) {
            throw new Error('Invalid OTP');
        }
        if (Date.now() > otpData.expiresAt) {
            throw new Error('OTP expired');
        }
        
        // Check if user already exists
        const users = getUsers();
        if (users.find(u => u.phone === phone)) {
            throw new Error('User already exists');
        }
        
        // Create new user
        const newUser = {
            id: Date.now(),
            name,
            email,
            phone,
            age,
            birth,
            photo,
            created_at: new Date().toISOString()
        };
        
        users.push(newUser);
        saveUsers(users);
        
        // Generate token
        const token = generateToken();
        localStorage.setItem('current_user', JSON.stringify(newUser));
        
        // Clear OTP
        localStorage.removeItem('hidaya_otp');
        
        return {
            success: true,
            token,
            user: newUser
        };
    },

    async login({ phone, password }) {
        await delay();
        
        // For testing, accept any phone with password "123456"
        const users = getUsers();
        let user = users.find(u => u.phone === phone);
        
        // If user doesn't exist, create a demo user
        if (!user) {
            user = {
                id: Date.now(),
                name: 'مستخدم جديد',
                email: phone + '@demo.com',
                phone,
                photo: null,
                created_at: new Date().toISOString()
            };
            users.push(user);
            saveUsers(users);
        }
        
        const token = generateToken();
        localStorage.setItem('current_user', JSON.stringify(user));
        
        return {
            success: true,
            token,
            user
        };
    },

    async getMe() {
        await delay();
        
        const user = JSON.parse(localStorage.getItem('current_user') || 'null');
        if (!user) {
            throw new Error('Not authenticated');
        }
        
        return { user };
    },

    async updateProfile(data) {
        await delay();
        
        const currentUser = JSON.parse(localStorage.getItem('current_user') || 'null');
        if (!currentUser) {
            throw new Error('Not authenticated');
        }
        
        const updatedUser = { ...currentUser, ...data };
        localStorage.setItem('current_user', JSON.stringify(updatedUser));
        
        // Update in users array
        const users = getUsers();
        const index = users.findIndex(u => u.id === currentUser.id);
        if (index !== -1) {
            users[index] = updatedUser;
            saveUsers(users);
        }
        
        return { user: updatedUser };
    },

    async logout() {
        await delay();
        
        this.setToken(null);
        localStorage.removeItem('current_user');
        
        return { success: true };
    },

    // Posts methods
    async getPosts() {
        await delay();
        
        const posts = getPosts();
        return { 
            data: posts,
            current_page: 1,
            last_page: 1,
            total: posts.length
        };
    },

    async createPost(formData) {
        await delay();
        
        const currentUser = JSON.parse(localStorage.getItem('current_user') || 'null');
        if (!currentUser) {
            throw new Error('Not authenticated');
        }
        
        const content = formData.get ? formData.get('content') : formData.content;
        const media = formData.get ? formData.get('media') : formData.media;
        
        const newPost = {
            id: Date.now(),
            user_id: currentUser.id,
            user_name: currentUser.name,
            user_photo: currentUser.photo,
            content,
            media,
            created_at: new Date().toISOString(),
            comments: []
        };
        
        const posts = getPosts();
        posts.unshift(newPost);
        savePosts(posts);
        
        return { 
            success: true,
            data: newPost
        };
    },

    // Comments methods
    async createComment(postId, content) {
        await delay();
        
        const currentUser = JSON.parse(localStorage.getItem('current_user') || 'null');
        if (!currentUser) {
            throw new Error('Not authenticated');
        }
        
        const posts = getPosts();
        const post = posts.find(p => p.id === postId);
        
        if (!post) {
            throw new Error('Post not found');
        }
        
        const comment = {
            id: Date.now(),
            user_id: currentUser.id,
            user_name: currentUser.name,
            content,
            created_at: new Date().toISOString()
        };
        
        post.comments = post.comments || [];
        post.comments.push(comment);
        savePosts(posts);
        
        return { success: true, data: comment };
    },

    async deletePost(postId) {
        await delay();
        
        const currentUser = JSON.parse(localStorage.getItem('current_user') || 'null');
        if (!currentUser) {
            throw new Error('Not authenticated');
        }
        
        let posts = getPosts();
        posts = posts.filter(p => p.id !== postId || p.user_id === currentUser.id);
        savePosts(posts);
        
        return { success: true };
    },

    // Auth object (for AuthContext compatibility)
    auth: {
        async getMe() {
            return api.getMe();
        },
        async register(data) {
            return api.register(data);
        },
        async login(data) {
            return api.login(data);
        },
        async sendOtp(phone) {
            return api.sendOtp({ phone });
        },
        async verifyOtp(phone, otp) {
            return api.register({ phone, otp });
        },
        async logout() {
            return api.logout();
        },
        async updateProfile(data) {
            return api.updateProfile(data);
        }
    }
};

// Initialize token on load
api.getToken();

export default api;
