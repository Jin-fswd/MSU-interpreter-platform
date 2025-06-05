export default function UserInfoSkeleton() {
  return (
    <div className="md:w-1/3 w-full md:mb-0 mb-8 p-6 bg-white rounded-2xl shadow flex flex-col items-center border border-gray-200 animate-pulse">
      <div className="w-24 h-24 rounded-full mb-4 bg-gray-200" />
      <div className="h-6 w-32 bg-gray-200 rounded mb-2" />
      <div className="h-3 w-16 bg-gray-200 rounded mb-2" />
      <div className="h-3 w-24 bg-gray-200 rounded mb-2" />
      <div className="h-3 w-20 bg-gray-200 rounded" />
    </div>
  );
}
