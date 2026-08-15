import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "@/lib/auth";
import { forumApi } from "@/lib/api";
import type { Post, PostCategory, PostListQuery } from "@/types";
import { formatDistanceToNow } from "date-fns";

const CATEGORIES: { value: PostCategory; label: string; icon: string; color: string }[] = [
  { value: "GENERAL", label: "General", icon: "����", color: "bg-blue-100 text-blue-700" },
  { value: "DRUG_REQUEST", label: "Drug Request", icon: "����", color: "bg-purple-100 text-purple-700" },
  { value: "MEDICAL_ADVICE", label: "Medical Advice", icon: "����", color: "bg-green-100 text-green-700" },
  { value: "ANNOUNCEMENT", label: "Announcement", icon: "����", color: "bg-amber-100 text-amber-700" },
];

const STATUS_BADGES: Record<string, string> = {
  OPEN: "bg-green-100 text-green-700",
  ANSWERED: "bg-blue-100 text-blue-700",
  CLOSED: "bg-gray-100 text-gray-700",
};

export default function ForumPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filters, setFilters] = useState<PostListQuery>({ category: "", page: 1, limit: 20 });
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({ title: "", content: "", category: "GENERAL" as PostCategory, tags: "", drug_name: "" });

  useEffect(() => {
    fetchPosts();
  }, [filters, page]);

  async function fetchPosts() {
    try {
      setLoading(true);
      const res = await forumApi.listPosts({ ...filters, page });
      setPosts(res.data);
      setTotal(res.total);
    } catch (error) {
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      await forumApi.createPost({
        title: form.title,
        content: form.content,
        category: form.category,
        tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
        drug_name: form.drug_name || undefined,
      });
      toast.success("Post created!");
      setShowCreateModal(false);
      setForm({ title: "", content: "", category: "GENERAL", tags: "", drug_name: "" });
      fetchPosts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create post");
    } finally {
      setCreating(false);
    }
  }

  function handleCategoryChange(cat: PostCategory) {
    setFilters(prev => ({ ...prev, category: cat }));
    setPage(1);
  }

  function getCategoryInfo(cat: PostCategory) {
    return CATEGORIES.find(c => c.value === cat) || CATEGORIES[0];
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Community Forum</h1>
            <p className="text-gray-500 mt-1">Ask questions, share knowledge, request medications</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-sky-500 text-white rounded-xl font-semibold hover:bg-sky-600 transition-colors"
          >
            Create Post
          </button>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => handleCategoryChange(undefined as any)}
            className={`px-4 py-2 rounded-xl font-medium transition-colors ${filters.category ? "bg-gray-100 text-gray-600" : "bg-sky-500 text-white"}`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => handleCategoryChange(cat.value)}
              className={`px-4 py-2 rounded-xl font-medium transition-colors ${filters.category === cat.value ? "bg-sky-500 text-white" : cat.color}`}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>

        {/* Posts List */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">����</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No posts yet</h3>
            <p className="text-gray-500 mb-6">Be the first to start a discussion!</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-sky-500 text-white rounded-xl font-semibold hover:bg-sky-600"
            >
              Create First Post
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <article key={post.id} className="bg-white rounded-2xl border border-gray-100 p-6 hover:border-sky-200 hover:shadow-md transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-xl">{post.author?.name?.[0]?.toUpperCase() || "?"}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGES[post.status] || "bg-gray-100 text-gray-700"}`}>
                        {post.status}
                      </span>
                      <span className="text-sm text-gray-500">by {post.author?.name || "Unknown"}</span>
                      <span className="text-sm text-gray-400">{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{post.title}</h3>
                    <p className="text-gray-600 mb-3 line-clamp-3">{post.content}</p>
                    
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                      <span className={`px-2 py-1 rounded-full ${getCategoryInfo(post.category).color} text-xs font-medium`}>
                        {getCategoryInfo(post.category).icon} {getCategoryInfo(post.category).label}
                      </span>
                      {post.drug_name && (
                        <span className="px-2 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-medium">
                          ��� {post.drug_name}
                        </span>
                      )}
                      <span>{post.view_count} views</span>
                      <span>{post.reply_count} replies</span>
                    </div>

                    {post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {post.tags.map((tag) => (
                          <span key={tag} className="px-2 py-1 rounded-full bg-gray-100 text-gray-600 text-xs">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => navigate(`/forum/${post.id}`)}
                    className="flex-shrink-0 px-4 py-2 text-sky-600 font-medium hover:bg-sky-50 rounded-lg transition-colors"
                  >
                    View
                  </button>
                </div>
              </article>
            ))}

            {/* Pagination */}
            {total > posts.length && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-xl disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="px-4 text-sm text-gray-600">Page {page}</span>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={page * filters.limit! >= total}
                  className="px-4 py-2 border border-gray-300 rounded-xl disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}

        {/* Create Post Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-semibold">Create New Post</h2>
                <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600">
                  ��
                </button>
              </div>
              <form onSubmit={handleCreatePost} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as PostCategory })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                  >
                    {CATEGORIES.map(c => (
                      <option key={c.value} value={c.value}>{c.icon} {c.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                    placeholder="What's your question or topic?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                  <textarea
                    required
                    rows={6}
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                    placeholder="Describe your question, drug request, or medical concern..."
                  />
                </div>

                {form.category === "DRUG_REQUEST" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Drug Name (optional)</label>
                    <input
                      type="text"
                      value={form.drug_name}
                      onChange={(e) => setForm({ ...form, drug_name: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                      placeholder="e.g. Amoxicillin 500mg"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                    placeholder="cardiology, prescription, urgent"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex-1 px-4 py-2.5 bg-sky-500 text-white rounded-xl font-medium hover:bg-sky-600 disabled:opacity-60"
                  >
                    {creating ? "Posting..." : "Create Post"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}