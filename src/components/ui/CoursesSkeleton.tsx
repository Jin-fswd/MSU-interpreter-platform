export default function CoursesSkeleton() {
  return (
    <div className="md:w-2/3 w-full">
      <div className="font-semibold text-lg mb-2">My Courses</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl shadow-lg h-56 animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}
