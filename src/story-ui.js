export const $=id=>document.getElementById(id)
export const button=(id,text,bare=false)=>`<button id="${id}" class="${bare?'bare':'solid'}">${text}</button>`
export const prop=name=>`<i class="prop ${name}" aria-hidden="true"></i>`
export const backdrop=place=>`<div class="storyPaint ${place} toned"></div>`
export const label='A LITTLE CHANGE'
