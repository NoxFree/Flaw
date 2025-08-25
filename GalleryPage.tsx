import { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Upload, Trash2, Calendar, Heart, ThumbsDown } from 'lucide-react';
import { toast } from 'sonner';

// Pour la démo: likes/dislikes/comments stockés en local state (à brancher à une API pour le vrai)
const initialLikes = {};
const initialDislikes = {};
const initialComments = {};

const GalleryPage = () => {
  const { galleryImages, addGalleryImage, deleteGalleryImage } = useData();
  const { user } = useAuth();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedImage, setSelectedImage] = useState<any | null>(null);
  const [likes, setLikes] = useState<{[id: string]: Set<string>}>({});
  const [dislikes, setDislikes] = useState<{[id: string]: Set<string>}>({});
  const [comments, setComments] = useState<{[id: string]: Array<{author: string, text: string, date: string}>}>({});
  const [newComment, setNewComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleImageUpload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const imageFile = formData.get('image') as File;

    if (!title || !imageFile) {
      setFormError('Veuillez remplir tous les champs');
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    // Simulate image upload - in real app, you'd upload to a server
    const imageUrl = URL.createObjectURL(imageFile);

    addGalleryImage({
      url: imageUrl,
      title,
      uploadDate: new Date().toISOString()
    });

    toast.success('Image ajoutée à la galerie !');
    setShowAddDialog(false);
    (e.target as HTMLFormElement).reset();
  };

  const handleDeleteImage = (imageId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette image ?')) {
      deleteGalleryImage(imageId);
      toast.success('Image supprimée');
    }
  };

  const isAdmin = user?.role === 'admin';

  // Likes/Dislikes
  const handleLike = (img) => {
    if (!user) return toast.error("Connecte-toi pour aimer !");
    setLikes(prev => ({
      ...prev,
      [img.id]: new Set([...(prev[img.id] || []), user.email])
    }));
    setDislikes(prev => ({
      ...prev,
      [img.id]: new Set([...(prev[img.id] || []).filter(e => e !== user.email)])
    }));
  };
  const handleDislike = (img) => {
    if (!user) return toast.error("Connecte-toi pour ne pas aimer !");
    setDislikes(prev => ({
      ...prev,
      [img.id]: new Set([...(prev[img.id] || []), user.email])
    }));
    setLikes(prev => ({
      ...prev,
      [img.id]: new Set([...(prev[img.id] || []).filter(e => e !== user.email)])
    }));
  };

  // Comments
  const handleAddComment = () => {
    if (!user) return toast.error("Connecte-toi pour commenter !");
    if (!newComment.trim()) return;
    setComments(prev => ({
      ...prev,
      [selectedImage.id]: [
        ...(prev[selectedImage.id] || []),
        { author: user.name || user.email, text: newComment, date: new Date().toISOString() }
      ]
    }));
    setNewComment('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-indigo-100 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* ... header and admin upload ... */}

        {/* Gallery Grid */}
        {galleryImages.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {galleryImages.map((image) => (
              <Card key={image.id} className="overflow-hidden group hover:shadow-2xl transition-shadow rounded-3xl bg-white/80 border-2 border-fuchsia-100">
                <CardContent className="p-0">
                  <div className="relative">
                    <img
                      src={image.url}
                      alt={image.title}
                      className="w-full h-64 object-cover cursor-pointer rounded-t-3xl transition-transform group-hover:scale-105"
                      onClick={() => setSelectedImage(image)}
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent text-white p-2 text-lg rounded-b-3xl font-semibold">{image.title}</div>

                    {/* Likes/Dislikes */}
                    <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                      <button onClick={() => handleLike(image)} className={`rounded-full p-2 bg-white shadow-lg ${likes[image.id]?.has(user?.email) ? 'text-pink-500' : 'text-gray-400'} hover:scale-110 transition-all`}>
                        <Heart className="w-6 h-6" /> <span className="text-base">{likes[image.id]?.size || 0}</span>
                      </button>
                      <button onClick={() => handleDislike(image)} className={`rounded-full p-2 bg-white shadow-lg ${dislikes[image.id]?.has(user?.email) ? 'text-blue-600' : 'text-gray-400'} hover:scale-110 transition-all`}>
                        <ThumbsDown className="w-6 h-6" /> <span className="text-base">{dislikes[image.id]?.size || 0}</span>
                      </button>
                    </div>
                    {/* Admin actions */}
                    {isAdmin && (
                      <div className="absolute top-4 left-4">
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteImage(image.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Upload className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucune image dans la galerie
            </h3>
            <p className="text-gray-600 mb-4">
              {isAdmin 
                ? "Commencez par ajouter votre première image !"
                : "Les administrateurs n'ont pas encore ajouté d'images."
              }
            </p>
            {isAdmin && (
              <Button onClick={() => setShowAddDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Ajouter la première image
              </Button>
            )}
          </div>
        )}

        {/* Image Modal avec commentaires */}
        <Dialog open={!!selectedImage} onOpenChange={() => { setSelectedImage(null); setNewComment('') }}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl p-0 shadow-2xl">
            {selectedImage && (
              <div className="flex flex-col md:flex-row">
                <div className="md:w-2/3 flex flex-col items-center bg-gradient-to-br from-fuchsia-50 via-pink-50 to-orange-50 rounded-t-3xl md:rounded-ss-3xl md:rounded-ee-none">
                  <img
                    src={selectedImage.url}
                    alt={selectedImage.title}
                    className="w-full h-auto max-h-[60vh] object-contain rounded-t-3xl"
                  />
                  <div className="p-4 w-full">
                    <h3 className="font-bold text-2xl text-fuchsia-700">{selectedImage.title}</h3>
                    <Badge variant="secondary" className="mt-2">
                      <Calendar className="w-3 h-3 mr-1" />
                      {selectedImage.uploadDate
                        ? new Date(selectedImage.uploadDate).toLocaleDateString('fr-FR')
                        : 'Date inconnue'}
                    </Badge>
                  </div>
                </div>
                <div className="md:w-1/3 bg-white/80 p-4 flex flex-col rounded-b-3xl md:rounded-be-3xl">
                  {/* Like/dislike encore ici */}
                  <div className="flex items-center gap-4 mb-6 justify-center">
                    <button onClick={() => handleLike(selectedImage)} className={`rounded-full p-2 bg-pink-100 shadow-lg ${likes[selectedImage.id]?.has(user?.email) ? 'text-pink-500' : 'text-gray-400'} hover:scale-110 transition-all`}>
                      <Heart className="w-6 h-6" /> <span className="text-base">{likes[selectedImage.id]?.size || 0}</span>
                    </button>
                    <button onClick={() => handleDislike(selectedImage)} className={`rounded-full p-2 bg-blue-100 shadow-lg ${dislikes[selectedImage.id]?.has(user?.email) ? 'text-blue-600' : 'text-gray-400'} hover:scale-110 transition-all`}>
                      <ThumbsDown className="w-6 h-6" /> <span className="text-base">{dislikes[selectedImage.id]?.size || 0}</span>
                    </button>
                  </div>
                  {/* Commentaires */}
                  <div className="flex-1 overflow-y-auto">
                    <h4 className="text-lg font-bold mb-2">Commentaires</h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {(comments[selectedImage.id] || []).length === 0 && (
                        <p className="text-gray-500 text-sm">Aucun commentaire.</p>
                      )}
                      {(comments[selectedImage.id] || []).map((c, i) => (
                        <div key={i} className="p-2 bg-fuchsia-50 rounded-xl shadow">
                          <div className="font-bold text-fuchsia-700">{c.author}</div>
                          <div className="text-xs text-gray-600 mb-1">{new Date(c.date).toLocaleString('fr-FR')}</div>
                          <div className="text-gray-800">{c.text}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Ajout commentaire */}
                  {user && (
                    <div className="mt-3">
                      <Input
                        placeholder="Ajouter un commentaire..."
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAddComment()}
                        className="mb-2"
                      />
                      <Button onClick={handleAddComment} className="w-full bg-gradient-to-r from-fuchsia-500 to-orange-400 font-bold">Envoyer</Button>
                    </div>
                  )}
                  {!user && (
                    <div className="text-center text-xs text-fuchsia-700 mt-3">Connecte-toi pour commenter !</div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default GalleryPage;