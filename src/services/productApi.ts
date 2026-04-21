import { createApi } from '@reduxjs/toolkit/query/react';
import type { Category, Product, ProductResponse } from '../types/Types';

/**
 * Local products API that reads from `public/simba_products.json`
 * and provides stubbed mutations (create/update/delete) that operate
 * only in the client cache (no backend).
 *
 * This keeps the same exported hooks names as the previous remote API so
 * the rest of the app can keep using them unchanged.
 */

type RawSimbaFile = {
  store?: { name?: string; tagline?: string; location?: string; currency?: string };
  products: any[]; // raw product objects from the JSON file
};

const SIMBA_JSON_PATH = '/simba_products.json';

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: async () => ({ data: {} }), // not used: we use per-endpoint queryFn
  tagTypes: ['GetPro'],
  endpoints: builder => ({
    // get all products from the local JSON file
    // NOTE: many parts of the app expect the product query response to be shaped like
    // { ok: boolean, data: Product[] } (e.g. callers access productsList.data). To remain
    // compatible we return that shape here and include the optional store metadata.
    getProducts: builder.query<{ ok: boolean; data: Product[]; store?: any }, void>({
      async queryFn() {
        try {
          const resp = await fetch(SIMBA_JSON_PATH, { cache: 'no-cache' });
          if (!resp.ok) {
            return { error: { status: resp.status, error: resp.statusText } };
          }
          const json: RawSimbaFile = await resp.json();
          // Map raw product shape into the app's Product type as best-effort.
          const products: Product[] = (json.products || []).map((p: any) => {
            return {
              // fallback to fields that the app expects; missing fields are filled with defaults
              reviews: p.reviews ?? [],
              id: String(p.id ?? p._id ?? p.productId ?? Date.now()),
              name: p.name ?? p.title ?? 'Unnamed product',
              description: p.description ?? p.desc ?? '',
              colors: p.colors ?? [],
              images: p.images ?? (p.image ? [p.image] : []),
              categoryId: p.categoryId ?? p.category ?? p.categoryName ?? '',
              categoryName: p.categoryName ?? p.category ?? '',
              sellerId: p.sellerId ?? p.seller ?? '',
              sizes:
                p.sizes ??
                (p.unit
                  ? [
                      {
                        id: 'default',
                        size: p.unit,
                        name: p.unit,
                        quantity: p.inStock ?? 0,
                        price: p.price ?? 0,
                        discount: 0,
                        expiryDate: '',
                        productId: '',
                        available: !!p.inStock,
                        createdAt: '',
                      },
                    ]
                  : []),
              createdAt: p.createdAt ?? new Date().toISOString(),
              updatedAt: p.updatedAt ?? new Date().toISOString(),
              manufacturer: p.manufacturer ?? '',
              data: p.data ?? [],
            } as Product;
          });
          // Return wrapped shape { ok, data, store } to match consumers
          return { data: { ok: true, data: products, store: json.store } };
        } catch (err: any) {
          return { error: { status: 'FETCH_ERROR', error: String(err.message ?? err) } };
        }
      },
      providesTags: ['GetPro'],
    }),

    // get single product by id (wraps result similar to ProductResponse)
    getProductById: builder.query<ProductResponse, string>({
      async queryFn(id: string) {
        try {
          const resp = await fetch(SIMBA_JSON_PATH, { cache: 'no-cache' });
          if (!resp.ok) {
            return { error: { status: resp.status, error: resp.statusText } };
          }
          const json: RawSimbaFile = await resp.json();
          const raw = (json.products || []).find((p: any) => String(p.id ?? p._id ?? p.productId) === String(id));
          if (!raw) {
            return { error: { status: 404, error: 'Product not found' } };
          }
          const product: Product = {
            reviews: raw.reviews ?? [],
            id: String(raw.id ?? raw._id ?? raw.productId),
            name: raw.name ?? raw.title ?? 'Unnamed product',
            description: raw.description ?? raw.desc ?? '',
            colors: raw.colors ?? [],
            images: raw.images ?? (raw.image ? [raw.image] : []),
            categoryId: raw.categoryId ?? raw.category ?? raw.categoryName ?? '',
            categoryName: raw.categoryName ?? raw.category ?? '',
            sellerId: raw.sellerId ?? raw.seller ?? '',
            sizes:
              raw.sizes ??
              (raw.unit
                ? [
                    {
                      id: 'default',
                      size: raw.unit,
                      name: raw.unit,
                      quantity: raw.inStock ?? 0,
                      price: raw.price ?? 0,
                      discount: 0,
                      expiryDate: '',
                      productId: '',
                      available: !!raw.inStock,
                      createdAt: '',
                    },
                  ]
                : []),
            createdAt: raw.createdAt ?? new Date().toISOString(),
            updatedAt: raw.updatedAt ?? new Date().toISOString(),
            manufacturer: raw.manufacturer ?? '',
            data: raw.data ?? [],
          };
          return { data: { ok: true, message: 'Product found', data: product } };
        } catch (err: any) {
          return { error: { status: 'FETCH_ERROR', error: String(err.message ?? err) } };
        }
      },
    }),

    // createProduct - stub: create a new product object locally and update cache optimistically
    // NOTE: return shape matches backend-like responses: { ok: boolean; message: string; data: Product }
    // Accept any input (e.g. FormData) so createProduct can be called with FormData from forms
    createProduct: builder.mutation<{ ok: boolean; message: string; data: Product }, any>({
      /**
       * Since there's no backend, we synthesize the created product and return a wrapper
       * that includes `ok` and `message` so existing consumers using `response.ok`
       * and `response.message` continue to work.
       */
      async queryFn(arg: any) {
        try {
          const newProduct: Product = {
            reviews: arg.reviews ?? [],
            id: String(arg.id ?? `local-${Date.now()}`),
            name: arg.name ?? 'New product',
            description: arg.description ?? '',
            colors: arg.colors ?? [],
            images: arg.images ?? [],
            categoryId: arg.categoryId ?? arg.categoryName ?? '',
            categoryName: arg.categoryName ?? '',
            sellerId: arg.sellerId ?? '',
            sizes: arg.sizes ?? [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            manufacturer: arg.manufacturer ?? '',
            data: arg.data ?? [],
          };
          // Return wrapped shape { ok, message, data } so callers using response.ok and response.message work
          return { data: { ok: true, message: 'Product created (local)', data: newProduct } };
        } catch (err: any) {
          return { error: { status: 'CREATE_ERROR', error: String(err.message ?? err) } };
        }
      },
      // ensure components refetch or get updated cache by invalidating tag
      invalidatesTags: ['GetPro'],
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        // Mark arg as used to avoid unused-variable diagnostics
        void arg;
        // Optimistic cache update: insert the new product into getProducts cache
        try {
          const created = await queryFulfilled;
          // result shape is { ok, message, data: Product }
          const newProduct = (created.data as any).data as Product;
          dispatch(
            productsApi.util.updateQueryData('getProducts', undefined, draft => {
              // The cached shape may be either Product[] (older) or { ok, data: Product[] }.
              // Handle both to remain compatible with existing consumers.
              if (Array.isArray(draft)) {
                (draft as Product[]).push(newProduct);
              } else if (draft && typeof draft === 'object' && 'data' in draft) {
                (draft as any).data.push(newProduct);
              } else {
                // Unexpected shape: do nothing
              }
            })
          );
        } catch {
          // noop - nothing to do on failure (no backend)
        }
      },
    }),

    // get products by seller - reads from local file and filters by sellerId
    getProductsBySeller: builder.query<Product[], string | void>({
      async queryFn(sellerId?: string) {
        try {
          const resp = await fetch(SIMBA_JSON_PATH, { cache: 'no-cache' });
          if (!resp.ok) {
            return { error: { status: resp.status, error: resp.statusText } };
          }
          const json: RawSimbaFile = await resp.json();
          const productsRaw = json.products || [];
          const filtered = sellerId
            ? productsRaw.filter((p: any) => String(p.sellerId ?? p.seller ?? '') === String(sellerId))
            : productsRaw;
          // map to Product shape similarly to getProducts
          const products: Product[] = filtered.map((p: any) => ({
            reviews: p.reviews ?? [],
            id: String(p.id ?? p._id ?? p.productId ?? Date.now()),
            name: p.name ?? p.title ?? 'Unnamed product',
            description: p.description ?? p.desc ?? '',
            colors: p.colors ?? [],
            images: p.images ?? (p.image ? [p.image] : []),
            categoryId: p.categoryId ?? p.category ?? p.categoryName ?? '',
            categoryName: p.categoryName ?? p.category ?? '',
            sellerId: p.sellerId ?? p.seller ?? '',
            sizes: p.sizes ?? [],
            createdAt: p.createdAt ?? new Date().toISOString(),
            updatedAt: p.updatedAt ?? new Date().toISOString(),
            manufacturer: p.manufacturer ?? '',
            data: p.data ?? [],
          }));
          return { data: products };
        } catch (err: any) {
          return { error: { status: 'FETCH_ERROR', error: String(err.message ?? err) } };
        }
      },
    }),

    // get all categories inferred from the products file
    getAllCategories: builder.query<Category[], void>({
      async queryFn() {
        try {
          const resp = await fetch(SIMBA_JSON_PATH, { cache: 'no-cache' });
          if (!resp.ok) {
            return { error: { status: resp.status, error: resp.statusText } };
          }
          const json: RawSimbaFile = await resp.json();
          const products = json.products || [];
          const unique = new Map<string, Category>();
          for (const p of products) {
            const catName = p.categoryName ?? p.category ?? '';
            const catId = String(p.categoryId ?? catName);
            if (!catName) continue;
            if (!unique.has(catId)) {
              unique.set(catId, { id: catId, name: catName, image: p.categoryImage ?? undefined, description: '' });
            }
          }
          return { data: Array.from(unique.values()) };
        } catch (err: any) {
          return { error: { status: 'FETCH_ERROR', error: String(err.message ?? err) } };
        }
      },
    }),

    // get product reviews - stubbed: returns reviews if present on product, otherwise empty array
    getProductReviews: builder.query<any[], string>({
      async queryFn(productId: string) {
        try {
          const resp = await fetch(SIMBA_JSON_PATH, { cache: 'no-cache' });
          if (!resp.ok) {
            return { error: { status: resp.status, error: resp.statusText } };
          }
          const json: RawSimbaFile = await resp.json();
          const raw = (json.products || []).find(
            (p: any) => String(p.id ?? p._id ?? p.productId) === String(productId)
          );
          return { data: raw?.reviews ?? [] };
        } catch (err: any) {
          return { error: { status: 'FETCH_ERROR', error: String(err.message ?? err) } };
        }
      },
    }),

    // updateProduct - stub: return the updated product and patch cache
    // NOTE: return wrapper { ok, message, data } to remain compatible with callers expecting response.ok/message
    updateProduct: builder.mutation<
      { ok: boolean; message: string; data: Product },
      { productId: string; updatedData: Partial<Product> }
    >({
      async queryFn({ productId, updatedData }) {
        try {
          // Create an "updated" product object. Since there is no backend,
          // we only synthesize the result.
          const resp = await fetch(SIMBA_JSON_PATH, { cache: 'no-cache' });
          const json: RawSimbaFile = await resp.json();
          const raw = (json.products || []).find(
            (p: any) => String(p.id ?? p._id ?? p.productId) === String(productId)
          );
          if (!raw) {
            // If product doesn't exist in file, still synthesize an object using updatedData
            const synthesized: Product = {
              reviews: updatedData.reviews ?? [],
              id: productId,
              name: updatedData.name ?? 'Updated product',
              description: updatedData.description ?? '',
              colors: updatedData.colors ?? [],
              images: updatedData.images ?? [],
              categoryId: updatedData.categoryId ?? updatedData.categoryName ?? '',
              categoryName: updatedData.categoryName ?? '',
              sellerId: updatedData.sellerId ?? '',
              sizes: updatedData.sizes ?? [],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              manufacturer: updatedData.manufacturer ?? '',
              data: updatedData.data ?? [],
            };
            // return wrapped shape
            return { data: { ok: true, message: 'Product updated (local)', data: synthesized } };
          }
          // merge raw and updatedData
          const merged: Product = {
            reviews: updatedData.reviews ?? raw.reviews ?? [],
            id: String(raw.id ?? raw._id ?? raw.productId ?? productId),
            name: updatedData.name ?? raw.name ?? 'Updated product',
            description: updatedData.description ?? raw.description ?? '',
            colors: updatedData.colors ?? raw.colors ?? [],
            images: updatedData.images ?? raw.images ?? (raw.image ? [raw.image] : []),
            categoryId: updatedData.categoryId ?? raw.categoryId ?? raw.category ?? '',
            categoryName: updatedData.categoryName ?? raw.categoryName ?? raw.category ?? '',
            sellerId: updatedData.sellerId ?? raw.sellerId ?? raw.seller ?? '',
            sizes: updatedData.sizes ?? raw.sizes ?? [],
            createdAt: raw.createdAt ?? new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            manufacturer: updatedData.manufacturer ?? raw.manufacturer ?? '',
            data: updatedData.data ?? raw.data ?? [],
          };
          // return wrapped shape
          return { data: { ok: true, message: 'Product updated (local)', data: merged } };
        } catch (err: any) {
          return { error: { status: 'UPDATE_ERROR', error: String(err.message ?? err) } };
        }
      },
      invalidatesTags: ['GetPro'],
      async onQueryStarted({ productId, updatedData }, { dispatch, queryFulfilled }) {
        // mark updatedData as used to avoid unused-variable diagnostics
        void updatedData;
        try {
          const result = await queryFulfilled;
          // result.data is { ok, message, data: Product }
          const updatedProduct = (result.data as any).data as Product;
          // patch the getProducts cache (handle both {ok,data} and plain array shapes)
          dispatch(
            productsApi.util.updateQueryData('getProducts', undefined, draft => {
              if (Array.isArray(draft)) {
                const arr = draft as Product[];
                const idx = arr.findIndex(p => String(p.id) === String(productId));
                if (idx >= 0) arr[idx] = updatedProduct;
                else arr.push(updatedProduct);
              } else if (draft && typeof draft === 'object' && 'data' in draft) {
                const arr = (draft as any).data as Product[];
                const idx = arr.findIndex((p: Product) => String(p.id) === String(productId));
                if (idx >= 0) arr[idx] = updatedProduct;
                else arr.push(updatedProduct);
              }
            })
          );
        } catch {
          // noop
        }
      },
    }),

    // deleteProduct - stub: succeed and remove from cache
    // returns wrapper shape { ok: boolean; message: string; data: { id: string } }
    deleteProduct: builder.mutation<{ ok: boolean; message: string; data: { id: string } }, string>({
      async queryFn(productId: string) {
        // no backend; pretend the deletion succeeded and return a wrapper response
        return { data: { ok: true, message: 'Deleted (local)', data: { id: productId } } };
      },
      invalidatesTags: ['GetPro'],
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(
            productsApi.util.updateQueryData('getProducts', undefined, draft => {
              // handle both array and { ok, data } shapes
              if (Array.isArray(draft)) {
                const arr = draft as Product[];
                const idx = arr.findIndex(p => String(p.id) === String(id));
                if (idx >= 0) arr.splice(idx, 1);
              } else if (draft && typeof draft === 'object' && 'data' in draft) {
                const arr = (draft as any).data as Product[];
                const idx = arr.findIndex((p: Product) => String(p.id) === String(id));
                if (idx >= 0) arr.splice(idx, 1);
              }
            })
          );
        } catch {
          // noop
        }
      },
    }),
  }),
});

// Export hooks with the same names the project expects
export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useCreateProductMutation,
  useGetProductsBySellerQuery,
  useGetAllCategoriesQuery,
  useGetProductReviewsQuery,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productsApi;
