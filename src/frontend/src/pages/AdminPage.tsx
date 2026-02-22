import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useCustomAdminAuth } from '../hooks/useCustomAdminAuth';
import { useIsCallerAdmin, useAddProduct, useUpdateShopDetails, useGetBusinessDescription, useGetContactInfo, useGetSocialMediaLinks } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { Loader2, Upload, Plus, Trash2, AlertCircle, Info } from 'lucide-react';
import { ExternalBlob } from '../backend';

export default function AdminPage() {
  const navigate = useNavigate();
  const { identity, login, loginStatus } = useInternetIdentity();
  const { isCustomAdminAuthenticated } = useCustomAdminAuth();
  const { data: isAdmin, isLoading: adminCheckLoading, isFetched: adminCheckFetched } = useIsCallerAdmin();
  const addProduct = useAddProduct();
  const updateShopDetails = useUpdateShopDetails();
  const { data: businessDescription = '' } = useGetBusinessDescription();
  const { data: contactInfo = '' } = useGetContactInfo();
  const { data: socialMediaLinks = [] } = useGetSocialMediaLinks();

  // Product form state
  const [productName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productMedia, setProductMedia] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Shop details state
  const [description, setDescription] = useState(businessDescription);
  const [contact, setContact] = useState(contactInfo);
  const [socialLinks, setSocialLinks] = useState<Array<[string, string]>>(socialMediaLinks);

  const isIIAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();
  const isAuthenticated = isIIAuthenticated || isCustomAdminAuthenticated;
  const hasAdminAccess = isAdmin || isCustomAdminAuthenticated;
  const isCustomAdminOnly = isCustomAdminAuthenticated && !isIIAuthenticated;
  const isAuthReady = loginStatus !== 'initializing' && loginStatus !== 'logging-in';

  // Debug logging for authentication state
  useEffect(() => {
    if (isIIAuthenticated && identity) {
      console.log('Current authenticated principal:', identity.getPrincipal().toString());
      console.log('Is admin:', isAdmin);
      console.log('Admin check loading:', adminCheckLoading);
      console.log('Admin check fetched:', adminCheckFetched);
    }
  }, [isIIAuthenticated, identity, isAdmin, adminCheckLoading, adminCheckFetched]);

  // Update local state when backend data loads
  useEffect(() => {
    setDescription(businessDescription);
    setContact(contactInfo);
    setSocialLinks(socialMediaLinks);
  }, [businessDescription, contactInfo, socialMediaLinks]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (isAuthReady && !isAuthenticated) {
      navigate({ to: '/admin-login' });
    }
  }, [isAuthenticated, isAuthReady, navigate]);

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProductMedia(file);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!productName.trim() || !productCategory.trim() || !productPrice) {
      toast.error('Please fill in all required fields');
      return;
    }

    const price = parseFloat(productPrice);
    if (isNaN(price) || price < 0) {
      toast.error('Please enter a valid price');
      return;
    }

    // Custom admin users cannot add products (backend limitation)
    if (isCustomAdminOnly) {
      toast.error('Please log in with Internet Identity to add products', {
        description: 'Demo credentials provide view-only access',
        action: {
          label: 'Login with II',
          onClick: () => login(),
        },
      });
      return;
    }

    try {
      let mediaBlob: ExternalBlob | null = null;

      if (productMedia) {
        const arrayBuffer = await productMedia.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        mediaBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress(percentage);
        });
      }

      await addProduct.mutateAsync({
        name: productName.trim(),
        description: productDescription.trim(),
        category: productCategory.trim(),
        price: BigInt(Math.round(price * 100)),
        media: mediaBlob,
      });

      toast.success('Product added successfully!');
      
      // Reset form
      setProductName('');
      setProductDescription('');
      setProductCategory('');
      setProductPrice('');
      setProductMedia(null);
      setUploadProgress(0);
      
      // Reset file input
      const fileInput = document.getElementById('product-media') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    } catch (error) {
      console.error('Failed to add product:', error);
      toast.error('Failed to add product. Please try again.');
    }
  };

  const handleUpdateShopDetails = async (e: React.FormEvent) => {
    e.preventDefault();

    // Custom admin users cannot update shop details (backend limitation)
    if (isCustomAdminOnly) {
      toast.error('Please log in with Internet Identity to update shop details', {
        description: 'Demo credentials provide view-only access',
        action: {
          label: 'Login with II',
          onClick: () => login(),
        },
      });
      return;
    }

    try {
      await updateShopDetails.mutateAsync({
        description: description.trim(),
        contact: contact.trim(),
        socialLinks: socialLinks.filter(([platform, url]) => platform.trim() && url.trim()),
      });

      toast.success('Shop details updated successfully!');
    } catch (error) {
      console.error('Failed to update shop details:', error);
      toast.error('Failed to update shop details. Please try again.');
    }
  };

  const addSocialLink = () => {
    setSocialLinks([...socialLinks, ['', '']]);
  };

  const updateSocialLink = (index: number, field: 'platform' | 'url', value: string) => {
    const newLinks = [...socialLinks];
    if (field === 'platform') {
      newLinks[index] = [value, newLinks[index][1]];
    } else {
      newLinks[index] = [newLinks[index][0], value];
    }
    setSocialLinks(newLinks);
  };

  const removeSocialLink = (index: number) => {
    setSocialLinks(socialLinks.filter((_, i) => i !== index));
  };

  const handleUpgradeToII = async () => {
    try {
      await login();
      toast.success('Successfully logged in with Internet Identity!');
    } catch (error) {
      console.error('Internet Identity login error:', error);
      toast.error('Failed to log in with Internet Identity');
    }
  };

  // Show loading while checking authentication and admin status
  if (!isAuthReady || (isIIAuthenticated && adminCheckLoading && !adminCheckFetched)) {
    return (
      <div className="container py-12 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">
            {!isAuthReady ? 'Checking authentication...' : 'Verifying admin access...'}
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container py-12">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please log in to access the admin panel.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate({ to: '/admin-login' })} className="w-full">
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!hasAdminAccess) {
    return (
      <div className="container py-12">
        <Card className="max-w-md mx-auto border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Access Denied</CardTitle>
            <CardDescription>
              You don't have admin permissions. Only the deployer principal has admin access.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-semibold">Your principal:</p>
                  <code className="block text-xs bg-destructive/10 p-2 rounded break-all">
                    {identity?.getPrincipal().toString()}
                  </code>
                  <p className="text-xs mt-2">
                    If you believe this is an error, please contact the application administrator.
                  </p>
                </div>
              </AlertDescription>
            </Alert>
            <div className="flex gap-2">
              <Button onClick={() => navigate({ to: '/' })} variant="outline" className="flex-1">
                Return to Home
              </Button>
              <Button 
                onClick={() => {
                  // Force re-check by invalidating the query
                  window.location.reload();
                }} 
                variant="secondary"
                className="flex-1"
              >
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-12 md:py-20">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Admin Panel</h1>
          {isCustomAdminOnly && (
            <Button onClick={handleUpgradeToII} variant="outline" size="sm">
              <Info className="mr-2 h-4 w-4" />
              Upgrade to Full Access
            </Button>
          )}
        </div>

        {isCustomAdminOnly && (
          <Alert className="mb-6 border-amber-500/50 bg-amber-500/10">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-sm text-amber-900 dark:text-amber-100">
              <strong>View-Only Mode:</strong> You are logged in with demo credentials. 
              To add products or update shop details, please log in with Internet Identity for full access.
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="products" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="shop">Shop Details</TabsTrigger>
          </TabsList>

          <TabsContent value="products">
            <Card>
              <CardHeader>
                <CardTitle>Add New Product</CardTitle>
                <CardDescription>
                  {isCustomAdminOnly 
                    ? 'View product form (Internet Identity required to submit)' 
                    : 'Add a new product to your catalog'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddProduct} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="product-name">Product Name *</Label>
                    <Input
                      id="product-name"
                      placeholder="Enter product name"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      required
                      disabled={isCustomAdminOnly}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="product-description">Description</Label>
                    <Textarea
                      id="product-description"
                      placeholder="Enter product description"
                      value={productDescription}
                      onChange={(e) => setProductDescription(e.target.value)}
                      rows={3}
                      disabled={isCustomAdminOnly}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="product-category">Category *</Label>
                      <Input
                        id="product-category"
                        placeholder="e.g., Electronics"
                        value={productCategory}
                        onChange={(e) => setProductCategory(e.target.value)}
                        required
                        disabled={isCustomAdminOnly}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="product-price">Price (USD) *</Label>
                      <Input
                        id="product-price"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={productPrice}
                        onChange={(e) => setProductPrice(e.target.value)}
                        required
                        disabled={isCustomAdminOnly}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="product-media">Product Image/Video</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="product-media"
                        type="file"
                        accept="image/*,video/*"
                        onChange={handleMediaChange}
                        disabled={isCustomAdminOnly || addProduct.isPending}
                        className="flex-1"
                      />
                      {productMedia && (
                        <span className="text-sm text-muted-foreground">
                          {productMedia.name}
                        </span>
                      )}
                    </div>
                    {uploadProgress > 0 && uploadProgress < 100 && (
                      <div className="w-full bg-secondary rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    )}
                  </div>

                  <Button 
                    type="submit" 
                    disabled={addProduct.isPending || isCustomAdminOnly}
                    className="w-full"
                  >
                    {addProduct.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Adding Product...
                      </>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Product
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shop">
            <Card>
              <CardHeader>
                <CardTitle>Shop Details</CardTitle>
                <CardDescription>
                  {isCustomAdminOnly 
                    ? 'View shop details (Internet Identity required to update)' 
                    : 'Update your shop information'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdateShopDetails} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="business-description">Business Description</Label>
                    <Textarea
                      id="business-description"
                      placeholder="Describe your business"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={4}
                      disabled={isCustomAdminOnly}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-info">Contact Information</Label>
                    <Textarea
                      id="contact-info"
                      placeholder="Email, phone, address, etc."
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      rows={3}
                      disabled={isCustomAdminOnly}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Social Media Links</Label>
                    <div className="space-y-2">
                      {socialLinks.map((link, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            placeholder="Platform (e.g., Facebook)"
                            value={link[0]}
                            onChange={(e) => updateSocialLink(index, 'platform', e.target.value)}
                            disabled={isCustomAdminOnly}
                            className="flex-1"
                          />
                          <Input
                            placeholder="URL"
                            value={link[1]}
                            onChange={(e) => updateSocialLink(index, 'url', e.target.value)}
                            disabled={isCustomAdminOnly}
                            className="flex-1"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => removeSocialLink(index)}
                            disabled={isCustomAdminOnly}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={addSocialLink}
                        disabled={isCustomAdminOnly}
                        className="w-full"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Social Link
                      </Button>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={updateShopDetails.isPending || isCustomAdminOnly}
                    className="w-full"
                  >
                    {updateShopDetails.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      'Update Shop Details'
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
