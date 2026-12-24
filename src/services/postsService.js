import initialPosts from '../data/mockPosts.json';
import { geocodeLocation } from '../utils/geocodeLocation.js';
import mockIdeas from '../data/mockIdeas.json';
import mockPosts from '../data/mockPosts.json';

const POSTS_KEY = 'looma_board_posts';
const INITIAL_DATA = [...mockIdeas, ...mockPosts, ...initialPosts];

export const postsService = {
  async getAllPosts() {
    try {
      const saved = localStorage.getItem(POSTS_KEY);
      if (saved) return JSON.parse(saved);
      localStorage.setItem(POSTS_KEY, JSON.stringify(INITIAL_DATA));
      return INITIAL_DATA;
    } catch (error) {
      throw new Error('Не вдалося завантажити пости.', { cause: error });
    }
  },

  async createPost(newPost) {
    try {
      const posts = await this.getAllPosts();
      const postWithId = { ...newPost, id: `post-${Date.now()}` };

      if (postWithId.location?.trim()) {
        const location = postWithId.location?.trim();
        const coords = await geocodeLocation(location);
        if (coords) {
          postWithId.lat = coords.lat;
          postWithId.lng = coords.lng;
        }
      }

      const updated = [postWithId, ...posts];
      localStorage.setItem(POSTS_KEY, JSON.stringify(updated));
      return updated;
      
    } catch (error) {
      throw new Error('Не вдалося зберегти запис.', { cause: error });
    }
  },

  async updatePost(updatedPost) {
    try {
      const posts = await this.getAllPosts();
      const existing = posts.find((post) => post.id === updatedPost.id);
      const nextPost = {...updatedPost};

      const newLocation = updatedPost.location?.trim() || '';
      const oldLocation = existing?.location?.trim() || '';

      if(!newLocation) {
        nextPost.lat = null;
        nextPost.lng = null;
      }
      else if(newLocation !== oldLocation) {
        const coords = await geocodeLocation(newLocation);
        if (coords) {
          nextPost.lat = coords.lat;
          nextPost.lng = coords.lng;
        }
      }

      const updated = posts.map((post) =>
        post.id === updatedPost.id ? { ...post, ...nextPost } : post
      );
      localStorage.setItem(POSTS_KEY, JSON.stringify(updated));
      return updated;
    } catch (error) {
      throw new Error('Не вдалося оновити запис.', { cause: error });
    }
  },

  async deletePost(id) {
    try {
      const posts = await this.getAllPosts();
      const updated = posts.filter((post) => post.id !== id);
      localStorage.setItem(POSTS_KEY, JSON.stringify(updated));
      return updated;
    } catch (error) {
      throw new Error('Не вдалося видалити запис.', { cause: error });
    }
  },
};