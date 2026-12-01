import { RoutingUnit } from './nextvoice.service';
/** Match Turkish/Latin names consistently even when entered without accents. */
export function unitSearchText(value:string):string {
 return value.toLocaleLowerCase('tr').normalize('NFKD').replace(/\p{M}/gu,'').replace(/ı/g,'i');
}
export function unitMatches(path:string,query:string):boolean {
 const text=unitSearchText(path);return unitSearchText(query).trim().split(/\s+/).every(word=>text.includes(word));
}
export function routingPath(unit:RoutingUnit,units:RoutingUnit[]):string {
 const index=new Map(units.map(row=>[row.id,row]));const parts=[unit.name];const seen=new Set([unit.id]);let parent=unit.parentId;
 while(parent&&parts.length<32&&!seen.has(parent)){seen.add(parent);const row=index.get(parent);if(!row)break;parts.unshift(row.name);parent=row.parentId;}return parts.join(' / ');
}
