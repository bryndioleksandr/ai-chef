// import type {FilterOptions} from "@ai-chef/shared";
//
// export interface FilterSidebarProps {
//     filterOptions?: FilterOptions,
//     className?: string,
// }
//
// export const FilterSidebar = ({filterOptions={}, className=''}: FilterSidebarProps) => {
//
//     return (
//         <div className={`flex flex-col gap-2 ${className}`}>
//             {Object.entries(filterOptions).map((key, value) => {
//                 return (
//                     <div className='p-3'>
//                         {key}: {value}
//                     </div>
//                 )
//             })}
//         </div>
//     )
// }