/**
 * Eudic API client
 */

import { EudicConfig } from './config.js';

//? means optional
export interface SaveWordRequest {
  word: string;
  language?: string;
  star?: number;
  context_line?: string;
  category_ids?: number[];
}

export interface SaveWordResponse {
  success?: boolean;
  message?: string;
  [key: string]: any;
}

export interface WordItem {
  word: string;
  exp?: string;
  add_time: string;
  star: number;
  context_line?: string;
}

export interface GetWordsResponse {
  data: WordItem[];
  message: string;
}

// Category interfaces
export interface Category {
  id: string;
  language: string;
  name: string;
}

export interface GetCategoriesResponse {
  data: Category[];
  message: string;
}

export interface CreateCategoryRequest {
  language: string;
  name: string;
}

export interface CreateCategoryResponse {
  data: Category;
  message: string;
}

export interface UpdateCategoryRequest {
  id: string;
  language: string;
  name: string;
}

export interface DeleteCategoryRequest {
  id: string;
  language: string;
  name: string;
}

// Batch word operations interfaces
export interface AddWordsRequest {
  language: string;
  category_id: string;
  words: string[];
}

export interface DeleteWordsRequest {
  language: string;
  category_id: string;
  words: string[];
}

export interface GetWordRequest {
  language: string;
  word: string;
}

export class EudicClient {
  constructor(private config: EudicConfig) {}

  async saveWord(request: SaveWordRequest): Promise<SaveWordResponse> {
    const payload = {
      language: request.language || 'en',
      word: request.word,
      star: request.star || 2,
      category_ids: request.category_ids || [0],
      ...(request.context_line && { context_line: request.context_line })
    };

    const headers = {
      'User-Agent': this.config.userAgent,
      'Authorization': this.config.authorizationToken,
      'Content-Type': 'application/json'
    };

    try {
      const response = await fetch(
        `${this.config.apiBaseUrl}/api/open/v1/studylist/word/`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      throw new Error(`Failed to save word: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async getWordsList(
    language: string = 'en',
    categoryId: number = 0,
    page: number = 1,
    pageSize: number = 20
  ): Promise<string[]> {
    const headers = {
      'User-Agent': this.config.userAgent,
      'Authorization': this.config.authorizationToken,
    };

    try {
      const url = new URL(`${this.config.apiBaseUrl}/api/open/v1/studylist/words/0`);
      url.searchParams.set('language', language);
      url.searchParams.set('category_id', categoryId.toString());
      url.searchParams.set('page', page.toString());
      url.searchParams.set('page_size', pageSize.toString());

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: GetWordsResponse = await response.json();
      
      // Return array of words only
      return result.data.map(item => item.word);
    } catch (error) {
      throw new Error(`Failed to get words list: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Category Management Methods

  async getCategories(language: string = 'en'): Promise<Category[]> {
    const headers = {
      'User-Agent': this.config.userAgent,
      'Authorization': this.config.authorizationToken,
    };

    try {
      const url = new URL(`${this.config.apiBaseUrl}/api/open/v1/studylist/category`);
      url.searchParams.set('language', language);

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: GetCategoriesResponse = await response.json();
      return result.data;
    } catch (error) {
      throw new Error(`Failed to get categories: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async createCategory(request: CreateCategoryRequest): Promise<Category> {
    const headers = {
      'User-Agent': this.config.userAgent,
      'Authorization': this.config.authorizationToken,
      'Content-Type': 'application/json'
    };

    try {
      const response = await fetch(
        `${this.config.apiBaseUrl}/api/open/v1/studylist/category`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify(request)
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: CreateCategoryResponse = await response.json();
      return result.data;
    } catch (error) {
      throw new Error(`Failed to create category: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async updateCategory(request: UpdateCategoryRequest): Promise<string> {
    const headers = {
      'User-Agent': this.config.userAgent,
      'Authorization': this.config.authorizationToken,
      'Content-Type': 'application/json'
    };

    try {
      const response = await fetch(
        `${this.config.apiBaseUrl}/api/open/v1/studylist/category`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify(request)
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result.message || 'Category updated successfully';
    } catch (error) {
      throw new Error(`Failed to update category: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async deleteCategory(request: DeleteCategoryRequest): Promise<string> {
    const headers = {
      'User-Agent': this.config.userAgent,
      'Authorization': this.config.authorizationToken,
      'Content-Type': 'application/json'
    };

    try {
      const response = await fetch(
        `${this.config.apiBaseUrl}/api/open/v1/studylist/category`,
        {
          method: 'DELETE',
          headers,
          body: JSON.stringify(request)
        }
      );

      if (!response.ok && response.status !== 204) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return 'Category deleted successfully';
    } catch (error) {
      throw new Error(`Failed to delete category: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Word Management Methods

  async getWord(language: string, word: string): Promise<WordItem> {
    const headers = {
      'User-Agent': this.config.userAgent,
      'Authorization': this.config.authorizationToken,
    };

    try {
      const url = new URL(`${this.config.apiBaseUrl}/api/open/v1/studylist/word`);
      url.searchParams.set('language', language);
      url.searchParams.set('word', word);

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: WordItem = await response.json();
      return result;
    } catch (error) {
      throw new Error(`Failed to get word: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async addWords(request: AddWordsRequest): Promise<string> {
    const headers = {
      'User-Agent': this.config.userAgent,
      'Authorization': this.config.authorizationToken,
      'Content-Type': 'application/json'
    };

    try {
      const response = await fetch(
        `${this.config.apiBaseUrl}/api/open/v1/studylist/words`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify(request)
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result.message || 'Words added successfully';
    } catch (error) {
      throw new Error(`Failed to add words: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async deleteWords(request: DeleteWordsRequest): Promise<string> {
    const headers = {
      'User-Agent': this.config.userAgent,
      'Authorization': this.config.authorizationToken,
      'Content-Type': 'application/json'
    };

    try {
      const response = await fetch(
        `${this.config.apiBaseUrl}/api/open/v1/studylist/words`,
        {
          method: 'DELETE',
          headers,
          body: JSON.stringify(request)
        }
      );

      if (!response.ok && response.status !== 204) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return 'Words deleted successfully';
    } catch (error) {
      throw new Error(`Failed to delete words: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}