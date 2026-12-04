import {useState} from 'react';

export default function useLocalStorage(key, initialValue){
  const [value,setValue]=useState(()=>{
    try{const stored=localStorage.getItem(key);return stored===null?initialValue:JSON.parse(stored)}
    catch{return initialValue}
  });
  const updateValue=nextValue=>{
    setValue(current=>{
      const next=typeof nextValue==='function'?nextValue(current):nextValue;
      try{localStorage.setItem(key,JSON.stringify(next))}catch(error){console.error('Could not save demo data',error)}
      return next;
    });
  };
  return [value,updateValue];
}
