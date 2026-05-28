'use client';

import { Navbar } from '@/components/Navbar';
import { Calendar, User, ArrowRight } from 'lucide-react';

export default function Blog() {
  const posts: any[] = [];

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white">
        {/* Header */}
        <div className="bg-blue-600 text-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-4xl font-bold mb-4">Blog de Salud</h1>
            <p className="text-blue-100">Artículos, consejos y noticias sobre salud y bienestar.</p>
          </div>
        </div>

        {/* Blog Posts */}
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <article
                key={post.id}
                className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition duration-300"
              >
                <div className={`${post.image} h-48 flex items-center justify-center`}>
                  <div className="text-center">
                    <div className="inline-block bg-white px-4 py-2 rounded-full text-sm font-medium text-blue-600">
                      {post.category}
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-2">{post.title}</h2>
                  <p className="text-gray-600 text-sm mb-4">{post.excerpt}</p>

                  <div className="space-y-2 text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{post.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span>{post.author}</span>
                    </div>
                  </div>

                  <button className="flex items-center gap-2 text-blue-600 font-bold hover:text-blue-700 transition">
                    Leer Más <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
