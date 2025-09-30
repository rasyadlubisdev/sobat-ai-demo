import { useState, useEffect } from 'react';
import { Template } from '@/lib/types/image-generation';

interface UseTemplatesReturn {
  templates: Template[];
  filteredTemplates: Template[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedTemplate: Template | null;
  setSelectedTemplate: (template: Template | null) => void;
}

export const useTemplates = (): UseTemplatesReturn => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const response = await fetch('/api/templates');
        if (response.ok) {
          const data = await response.json();
          setTemplates(data.templates);
          setFilteredTemplates(data.templates);
        } else {
          console.error('Failed to fetch templates');
          // Fallback to mock data
          const mockTemplates: Template[] = [
            {
              id: '1',
              title: 'Coffee Template',
              preview: 'https://picsum.photos/400/600?random=1',
              category: 'Food & Beverage',
              tags: ['coffee', 'cafe', 'drink'],
            },
            {
              id: '2',
              title: 'Food Template',
              preview: 'https://picsum.photos/400/600?random=2',
              category: 'Food & Beverage',
              tags: ['food', 'restaurant', 'meal'],
            },
            {
              id: '3',
              title: 'Product Template',
              preview: 'https://picsum.photos/400/600?random=3',
              category: 'E-commerce',
              tags: ['product', 'sale', 'shopping'],
            },
            {
              id: '4',
              title: 'Sale Template',
              preview: 'https://picsum.photos/400/600?random=4',
              category: 'E-commerce',
              tags: ['sale', 'discount', 'promotion'],
            },
          ];
          setTemplates(mockTemplates);
          setFilteredTemplates(mockTemplates);
        }
      } catch (error) {
        console.error('Error fetching templates:', error);
        // Use empty array on error
        setTemplates([]);
        setFilteredTemplates([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTemplates();
  }, []);

  useEffect(() => {
    if (!searchQuery) {
      setFilteredTemplates(templates);
    } else {
      const filtered = templates.filter(template =>
        template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredTemplates(filtered);
    }
  }, [searchQuery, templates]);

  return {
    templates,
    filteredTemplates,
    isLoading,
    searchQuery,
    setSearchQuery,
    selectedTemplate,
    setSelectedTemplate,
  };
};