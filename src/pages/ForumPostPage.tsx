import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "@/lib/auth";
import { forumApi } from "@/lib/api";
import type { Post, Comment } from "@/types";
import { formatDistanceToNow } from "date-fns";

const STATUS_BADGES: Record<string, string> = {
  OPEN: "bg-green-100 text-green-700",
  ANSWERED: "bg-blue-100 text-blue-700",
  CLOSED: "bg-gray-100 text-gray-700",
};

const CATEGORIES = {
  GENERAL: { label: "General", icon: "����", color: "bg-blue-100 text-blue-700" },
  DRUG_REQUEST: { label: "Drug Request", icon: "����", color: "bg-purple-100 text-purple-700" },
  MEDICAL_ADVICE: { label: "Medical Advice", icon: "����", color: "bg-green-100 text-green-700" },
  ANNOUNCEMENT: { label: "Announcement", icon: "����", color: "bg-amber-100 text-amber-700" },
};

export default function ForumPostPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (id) {
      fetchPost();
      fetchComments();
    }
  }, [id, page]);

  async function fetchPost() {
    try {
      const data = await forumApi.getPost(id!);
      setPost(data);
    } catch (error) {
      toast.error("Failed to load post");
      navigate("/forum");
    } finally {
      setLoading(false);
    }
  }

  async function fetchComments() {
    try {
      const res = await forumApi.listComments(id!, page);
      setComments(res.data);
    } catch (error) {
      toast.error("Failed to load comments");
    }
  }

  async function handleSubmitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmitting(true);
    try {
      const newComment = await forumApi.createComment(id!, commentText);
      setComments(prev => [...prev, newComment as any]);
      setCommentText("");
      toast.success("Comment added!");
      // Refresh post to update reply count
      fetchPost();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to add comment");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAcceptComment(commentId: string) {
    try {
      await forumApi.acceptComment(commentId);
      toast.success("Comment marked as accepted answer");
      setComments(prev => prev.map(c => c.id === commentId ? { ...c, is_accepted: true } : c));
      if (post) {
        setPost({ ...post, status: "ANSWERED" });
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to accept comment");
    }
  }

  async function handleDeletePost() {
    if (!confirm("Are you sure you want to delete this post?")) return;
    try {
      await forumApi.deletePost(id!);
      toast.success("Post deleted");
      navigate("/forum");
    } catch (error) {
      toast.error("Failed to delete post");
    }
  }

  if (loading || !post) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-sky-500 border-t-transparent"></div>
      </div>
    );
  }

  const cat = CATEGORIES[post.category as keyof typeof CATEGORIES] || CATEGORIES.GENERAL;
  const canManage = user && (user.id === post.author_id || user.role === "ADMIN");

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/forum")}
          className="mb-6 text-sky-600 hover:text-sky-800 flex items-center gap-1 text-sm font-medium"
        >
          ← Back to Forum
        </button>

        {/* Post */}
        <article className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGES[post.status] || "bg-gray-100 text-gray-700"}`}>
              {post.status}
            </span>
            <span className={`px-2 py-1 rounded-full ${cat.color} text-xs font-medium`}>
              {cat.icon} {cat.label}
            </span>
            {post.drug_name && (
              <span className="px-2 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-medium">
                ��� {post.drug_name}
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-4">{post.title}</h1>

          <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center">
                <span className="text-sm">{post.author?.name?.[0]?.toUpperCase() || "?"}</span>
              </div>
              <span>{post.author?.name || "Unknown"}</span>
            </div>
            <span>{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</span>
            <span>·</span>
            <span>{post.view_count} views</span>
            <span>·</span>
            <span>{post.reply_count} replies</span>
          </div>

          <div className="prose prose-gray max-w-none mb-4">
            <p className="whitespace-pre-wrap text-gray-700">{post.content}</p>
          </div>

          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags.map((tag) => (
                <span key={tag} className="px-2 py-1 rounded-full bg-gray-100 text-gray-600 text-xs">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {canManage && (
            <div className="flex gap-2 pt-4 border-t border-gray-100">
              <button
                onClick={handleDeletePost}
                className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium"
              >
                Delete Post
              </button>
            </div>
          )}
        </article>

        {/* Comments */}
        <section className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Comments ({post.reply_count})</h2>

          {/* Add Comment Form */}
          {user && (
            <form onSubmit={handleSubmitComment} className="mb-6">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={3}
                placeholder="Write your response..."
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400 mb-3"
              />
              <button
                type="submit"
                disabled={submitting || !commentText.trim()}
                className="px-6 py-2.5 bg-sky-500 text-white rounded-xl font-medium hover:bg-sky-600 disabled:opacity-60"
              >
                {submitting ? "Posting..." : "Post Comment"}
              </button>
            </form>
          )}

          {/* Comments List */}
          {comments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No comments yet. Be the first to respond!
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className={`p-4 rounded-xl border ${
                    comment.is_accepted ? "border-green-300 bg-green-50" : "border-gray-100"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm">{comment.author?.name?.[0]?.toUpperCase() || "?"}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-gray-900">{comment.author?.name || "Unknown"}</span>
                        <span className="text-sm text-gray-500">
                          {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                        </span>
                        {comment.is_accepted && (
                          <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
                            �� Accepted Answer
                          </span>
                        )}
                      </div>
                      <p className="text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                      {user && user.id === post.author_id && !comment.is_accepted && (
                        <button
                          onClick={() => handleAcceptComment(comment.id)}
                          className="mt-2 text-sm text-sky-600 hover:text-sky-800 font-medium"
                        >
                          Mark as accepted answer
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Pagination */}
              <div className="flex items-center justify-center gap-2 mt-6 pt-4 border-t border-gray-100">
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
                  className="px-4 py-2 border border-gray-300 rounded-xl"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}