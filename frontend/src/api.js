import axios from "axios";

const api = axios.create({ 
  baseURL: process.env.REACT_APP_API_URL 
    ? `${process.env.REACT_APP_API_URL}/api` 
    : "/api" 
});
```

---

Then save the file and in VS Code terminal:
```
cd Desktop\Connexus
git add .
git commit -m "Fix API URL for production"
git push

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("connexus_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const signup           = (d)        => api.post("/auth/signup", d);
export const login            = (d)        => api.post("/auth/login", d);
export const getMe            = ()         => api.get("/auth/me");
export const updateProfile    = (d)        => api.put("/auth/profile", d);
export const getUsers         = ()         => api.get("/auth/users");
export const followUser       = (id)       => api.put(`/auth/follow/${id}`);

export const getPosts         = (p=1)      => api.get(`/posts?page=${p}&limit=8`);
export const getMyPosts       = ()         => api.get("/posts/my");
export const createPost       = (d)        => api.post("/posts", d);
export const deletePost       = (id)       => api.delete(`/posts/${id}`);
export const likePost         = (id)       => api.put(`/posts/${id}/like`);
export const addComment       = (id, text) => api.post(`/posts/${id}/comment`, { text });

export const getReels         = (p=1)      => api.get(`/posts/reels?page=${p}&limit=4`);

export const getStories       = ()         => api.get("/stories");
export const addStory         = (image)    => api.post("/stories", { image });
export const deleteStoryImg   = (id, idx)  => api.delete(`/stories/${id}/image/${idx}`);
export const deleteAllStories = (id)       => api.delete(`/stories/${id}`);

export const getMessages      = (uid)      => api.get(`/messages/${uid}`);
export const sendMessage      = (d)        => api.post("/messages", d);

export default api;