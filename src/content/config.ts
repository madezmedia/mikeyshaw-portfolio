import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
	type: 'content',
	schema: z.object({
		title: z.string().min(10).max(120),
		description: z.string().min(30).max(180),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		author: z.string().default('Mikey Shaw'),
		category: z.enum(['Agent Memory', 'AI Systems', 'Automation', 'Operations']),
		tags: z.array(z.string()).default([]),
		coverImage: z.string().default('/images/og/mikeyshaw-og.jpg'),
		coverAlt: z.string().optional(),
		readingTime: z.string().default('5 min read'),
		featured: z.boolean().default(false),
		draft: z.boolean().default(false),
	}),
});

export const collections = { blog };
