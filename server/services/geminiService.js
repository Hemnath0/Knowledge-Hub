const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  async generateSummary(content) {
    try {
      const prompt = `Please provide a concise summary (2-3 sentences) of the following document content:\n\n${content}`;
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Error generating summary:', error);
      if (error.status === 429) {
        return 'Summary generation temporarily unavailable (API quota exceeded). Please try again later.';
      }
      return 'Summary generation failed. Please try again later.';
    }
  }

  async generateTags(content) {
    try {
      const prompt = `Analyze the following document content and generate 3-5 relevant tags (single words or short phrases). Return only the tags separated by commas:\n\n${content}`;
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const tagsText = response.text().trim();
      return tagsText.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    } catch (error) {
      console.error('Error generating tags:', error);
      if (error.status === 429) {
        return ['api-quota-exceeded'];
      }
      return [];
    }
  }

  async semanticSearch(query, documents) {
    try {
      const docContext = documents.map(doc => 
        `Title: ${doc.title}\nContent: ${doc.content}\nTags: ${doc.tags.join(', ')}`
      ).join('\n\n---\n\n');

      const prompt = `Based on the following documents, find the most relevant ones for the query: "${query}"\n\nDocuments:\n${docContext}\n\nPlease provide a ranked list of the most relevant documents with brief explanations of why they match the query.`;
      
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Error in semantic search:', error);
      if (error.status === 429) {
        return 'Semantic search temporarily unavailable (API quota exceeded). Please try again later.';
      }
      return 'Semantic search failed. Please try again later.';
    }
  }

  async answerQuestion(question, documents) {
    try {
      const docContext = documents.map(doc => 
        `Title: ${doc.title}\nContent: ${doc.content}`
      ).join('\n\n---\n\n');

      const prompt = `Based on the following documents, please answer this question: "${question}"\n\nIf the answer cannot be found in the documents, please say so.\n\nDocuments:\n${docContext}`;
      
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Error answering question:', error);
      if (error.status === 429) {
        return 'Q&A temporarily unavailable (API quota exceeded). Please try again later.';
      }
      return 'Unable to answer the question at this time. Please try again later.';
    }
  }
}

module.exports = new GeminiService();
