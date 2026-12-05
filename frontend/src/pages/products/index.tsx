type ProductDetailsPageProps = {
  productId: string;
};

export default function ProductDetailsPage({ productId }: ProductDetailsPageProps) {
  return <main>{productId}</main>;
}
