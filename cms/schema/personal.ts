import {CoverFrame} from "../cover-frame";
import { defineType, defineField, defineArrayMember } from "sanity";

const line = (name: string, title?: string) => defineField({
  name, title, type: "string", validation: rule => rule.required(),
});
const body = (name: string, title?: string) => defineField({
  name, title, type: "text", rows: 4, validation: rule => rule.required(),
});
const image = (name = "image") => defineField({ name, type: "image", validation: rule => rule.required().assetRequired() });
const intro = (name: string, group: string) => defineField({
  name, group, type: "object", fields: [line("heading"), body("body")], validation: rule => rule.required(),
});

export const personalPages = defineType({
  name: "personalPages", type: "document", title: "Manual & About",
  groups: [
    {name:"music", title:"Music", default:true}, {name:"fashion", title:"Fashion"},
    {name:"instagram", title:"Instagram"}, {name:"manual", title:"Writing & interests"},
    {name:"about", title:"About & experience"},
  ],
  preview: { prepare: () => ({title: "Manual & About"}) },
  fields: [
    defineField({name:"record", title:"Featured record", group:"music", type:"object",
      validation: rule => rule.required(),
      fields: [
        line("artist"), line("title","Album or song title"),
        defineField({name:"year",type:"string",validation: rule => rule.required().regex(/^\d{4}$/)}),
        image("cover"),
        defineField({name:"spotify",title:"Spotify share link",type:"url",
          description:"Paste a Spotify album or track link. Leave blank to search Spotify albums by artist and title.",
          validation: rule => rule.custom(value => !value || /^https:\/\/open\.spotify\.com\/(?:intl-[^/]+\/)?(?:album|track)\/[a-zA-Z0-9]+(?:\?.*)?$/.test(value) || "Use a Spotify album or track share link.")}),
      ]}),
    intro("music","music"),
    defineField({name:"performances",group:"music",type:"array",of:[defineArrayMember({type:"object",name:"performance",
      fields:[line("title"),line("caption"),defineField({name:"video",type:"file",options:{accept:"video/mp4,video/webm"},validation: rule => rule.required().assetRequired()}),
        defineField({name:"coverTime",title:"Sleeve frame",type:"number",components:{input:CoverFrame},validation:rule=>rule.min(0)}),
      ]})]}),
    intro("fashion","fashion"),
    defineField({name:"looks",group:"fashion",type:"array",validation:rule=>rule.required().min(1),
      of:[defineArrayMember({type:"object",name:"look",fields:[line("name"),image(),line("alt","Image description")]})]}),
    defineField({name:"posts",group:"instagram",type:"array",validation:rule=>rule.required().min(1).max(10),
      of:[defineArrayMember({name:"post",type:"object",fields:[image(),line("alt","Image description"),
        defineField({name:"href",title:"Instagram post URL",type:"url",validation:rule=>rule.required().uri({scheme:["https"]})})]})]}),
    intro("gaming","manual"),intro("writing","manual"),
    {...body("poemOpening"),group:"manual"},{...body("poemEnding"),group:"manual"},
    defineField({name:"illustration",type:"image",group:"manual"}),
    defineField({name:"morePoems",title:"Additional poems",group:"manual",type:"array",
      description:"These follow the opening poem. Drag to change their order.",
      of:[defineArrayMember({name:"poem",type:"object",fields:[
        line("title"),body("intro","Short introduction"),body("opening","Opening lines"),
        body("ending","Remaining lines"),image(),line("alt","Illustration description"),
      ]})]}),
    defineField({name:"interests",group:"manual",type:"array",validation:rule=>rule.required().min(1),
      of:[defineArrayMember({name:"interest",type:"object",fields:[line("number"),line("title"),body("text"),line("link","Link label"),
        defineField({name:"href",type:"url",validation:rule=>rule.required().uri({allowRelative:true,scheme:["https"]})})]})]}),
    defineField({name:"story",title:"A way of seeing",type:"array",group:"about",of:[{type:"text"}],validation:rule=>rule.required().min(1)}),
    defineField({name:"practice",title:"Experience without a project page",group:"about",type:"array",
      description:"Published projects appear automatically. Only add other work here. Entries are sorted by date.",
      of:[defineArrayMember({name:"engagement",type:"object",fields:[line("title"),line("role"),body("description"),
        defineField({name:"date",type:"date",validation:rule=>rule.required()}),
        defineField({name:"href",title:"Optional link",type:"url",validation:rule=>rule.uri({scheme:["https"]})})]})]}),
  ],
});
