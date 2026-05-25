import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import OptimizedImage from './OptimizedImage';

interface Item {
  id: string;
  img: string;
  title?: string;
  subtitle?: string;
  height?: number;
  year?: string;
}

interface CustomMasonryProps {
  items: Item[];
  onItemClick?: (item: Item) => void;
  columns?: number;
  variant?: 'default' | 'featured'; // 'featured' for special pattern layout
}

const CustomMasonry: React.FC<CustomMasonryProps> = ({ 
  items, 
  onItemClick,
  columns = 3,
  variant = 'default',
}) => {
  const distributedColumns = useMemo(() => {
    const heights = new Array(columns).fill(0);
    const cols = Array.from({ length: columns }, () => [] as Item[]);

    for (const item of items) {
      const minColIdx = heights.indexOf(Math.min(...heights));
      const itemHeight = item.height ?? 350;
      heights[minColIdx] += itemHeight + 24; // match gap-6 (24px)
      cols[minColIdx].push(item);
    }

    return cols;
  }, [items, columns]);

  return (
    <div className="w-full">
      {variant === 'featured' && items.length >= 5 ? (
        <div className="grid grid-cols-3 gap-6 auto-rows-max">
          {items.map((item, idx) => {
            const colSpan = 'col-span-1';
            let rowSpan = 'row-span-2';

            if (idx % 5 === 0 || idx % 5 === 2) {
              rowSpan = 'row-span-2';
            } else if (idx % 5 === 1 || idx % 5 === 3 || idx % 5 === 4) {
              rowSpan = 'row-span-1';
            }

            return (
              <motion.div
                key={item.id}
                className={`cursor-pointer group overflow-hidden rounded-lg shadow-md transition-all duration-300 hover:shadow-xl hover:scale-[0.98] ${colSpan} ${rowSpan}`}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.01, margin: '0px 0px -6% 0px' }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => onItemClick?.(item)}
              >
                <div className="relative w-full h-full">
                  <OptimizedImage
                    src={item.img}
                    alt={item.title || 'Production'}
                    className="w-full h-full object-cover"
                    sizes="(min-width: 1024px) 33vw, 100vw"
                  />
                  {item.year && (
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold px-2.5 py-1 rounded-full border border-white/10 z-10 shadow-lg">
                      {item.year}
                    </div>
                  )}
                  {(item.title || item.subtitle) && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 transition-all duration-300">
                      {item.title && (<h3 className="font-bold text-sm text-white line-clamp-2">{item.title}</h3>)}
                      {item.subtitle && (<p className="text-xs text-white/90 line-clamp-1 mt-1">{item.subtitle}</p>)}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {distributedColumns.map((columnItemsList, colIdx) => (
            <div key={`col-${colIdx}`} className="flex flex-col gap-6">
              {columnItemsList.map((item) => (
                <motion.div
                  key={item.id}
                  className="cursor-pointer group overflow-hidden rounded-lg shadow-md transition-all duration-300 hover:shadow-xl hover:scale-[0.98]"
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.01, margin: '0px 0px -6% 0px' }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => onItemClick?.(item)}
                  style={{ height: item.height ? `${item.height}px` : '350px' }}
                >
                  <div className="relative w-full h-full">
                    <OptimizedImage
                      src={item.img}
                      alt={item.title || 'Production'}
                      className="w-full h-full object-cover"
                      sizes="(min-width: 1024px) 33vw, 100vw"
                    />
                    {item.year && (
                      <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold px-2.5 py-1 rounded-full border border-white/10 z-10 shadow-lg">
                        {item.year}
                      </div>
                    )}
                    {(item.title || item.subtitle) && (
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 transition-all duration-300">
                        {item.title && (<h3 className="font-bold text-sm text-white line-clamp-2">{item.title}</h3>)}
                        {item.subtitle && (<p className="text-xs text-white/90 line-clamp-1 mt-1">{item.subtitle}</p>)}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomMasonry;
