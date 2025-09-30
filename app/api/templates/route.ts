import { NextResponse } from 'next/server';

const MOCK_TEMPLATES = [
  {
    id: 'template_1',
    title: 'Menu Baru Kopsu',
    preview: 'https://picsum.photos/400/600?random=1',
    category: 'Food & Beverage',
    tags: ['coffee', 'menu', 'drink', 'kopsu'],
    description: 'Template untuk promosi menu baru kopi susu',
    style: 'modern minimalist with warm colors',
  },
  {
    id: 'template_2',
    title: 'Food Promotion',
    preview: 'https://picsum.photos/400/600?random=2',
    category: 'Food & Beverage',
    tags: ['food', 'promotion', 'restaurant'],
    description: 'Template untuk promosi makanan',
    style: 'vibrant and appetizing food photography style',
  },
  {
    id: 'template_3',
    title: 'Product Showcase',
    preview: 'https://picsum.photos/400/600?random=3',
    category: 'E-commerce',
    tags: ['product', 'showcase', 'sale'],
    description: 'Template untuk showcase produk',
    style: 'clean product photography with professional lighting',
  },
  {
    id: 'template_4',
    title: 'Sale Banner',
    preview: 'https://picsum.photos/400/600?random=4',
    category: 'E-commerce',
    tags: ['sale', 'discount', 'promotion', 'banner'],
    description: 'Template untuk banner sale/diskon',
    style: 'bold typography with attention-grabbing design elements',
  },
  {
    id: 'template_5',
    title: 'Event Announcement',
    preview: 'https://picsum.photos/400/600?random=5',
    category: 'Event',
    tags: ['event', 'announcement', 'invitation'],
    description: 'Template untuk pengumuman event',
    style: 'elegant event poster design with clear information hierarchy',
  },
  {
    id: 'template_6',
    title: 'Quote Post',
    preview: 'https://picsum.photos/400/600?random=6',
    category: 'Content',
    tags: ['quote', 'inspiration', 'motivation'],
    description: 'Template untuk post quote inspiratif',
    style: 'typography-focused design with inspirational aesthetics',
  }
];

export async function GET() {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return NextResponse.json({
      templates: MOCK_TEMPLATES,
      total: MOCK_TEMPLATES.length,
    });
  } catch (error) {
    console.error('Templates API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}