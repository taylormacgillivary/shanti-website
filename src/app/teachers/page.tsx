"use client";

import Image from "next/image";
import { Bio } from "@/components/ui/Bio";
import { PageHero } from "@/components/page-hero";
import { useEffect, useRef, useState } from "react";

const teachers = [
  {
    name: "Uriel MacGillivary",
    title: "Founder",
    certifications: "E-RYT 500 Hour, Reiki Master",
    image: "/images-in-use/teachers-used/uriel-macgillivary-bio-2026.jpg",
    bio: "Founder of Shanti Hot Yoga, Uriel found yoga during her years as a successful corporate manager. Tired of being on the corporate treadmill she combined her management skills with her passion and love for yoga and has made it her life mission to share the countless benefits that Yoga has to offer. She co-owns three vibrant yoga studios in the Halifax area with her family.\nHer greatest accomplishment has been building a traditional yoga school in Atlantic Canada that is innovative, interactive and raises the bar on how we develop students to become great teachers. On the first day of training she promises her students they will learn about the heart of yoga and will become yoga teachers, not yoga instructors.\nUriels' voracious appetite for the study has taken her into some of the greatest adventures of her life. During the past 10 years, she has studied intensively with international teachers Christina Sell, Ana Forest, and the late Georg Feuerstein where she studied the history and philosophy of yoga in depth. She is trained in the Iyengar, Anusara, and Tantric methods of yoga, but it wasn't until she began her studies with Yogarupa Rod Stryker that she found the inspiration to combine all that yoga has to offer in a skillful play between energy, asana, meditation, pranayama, and Ayurveda. She is currently completing her ParaYoga Masters training program, a living link to the ancient traditions of yoga and tantra, with Rod Stryker.\nUriels' passion for the tradition of yoga has expanded her view of how yoga transforms the human body, mind, and soul. She looks forward to sharing her knowledge and wisdom in her weekly classes, yoga teacher trainings, and retreats.\nUriel applies her extensive study of the ancient yoga tradition to her practice of quantum healing. She believes the body can heal itself by accessing what is already available to us all: life force energy, or Prana. Uriel is a master Reiki healer and has her Level 1 Quantum Touch training.",
    featured: true
  },
  {
    name: "Taylor MacGillivary",
    title: "Co-owner & Teacher",
    image: "/images-in-use/teachers-used/taylor-macgillivary.jpg",
    bio: "Taylor's curiosity of Yoga practice came quickly after doing his first Teacher Training with Moksha Yoga in 2011. Taylor feels a close connection with the traditional practices of Yoga, practicing and teaching with Sri. T. Krishnamacharya's lineage as his guidelines, approaching Yoga practice as medicine for your body and your mind. Staying true to Yoga's origins while keeping practice light and accessible is what he strives for in his classes.\nTaylor draws on 700+ hours of study, ranging from contemporary Canadian teacher Ryan Leier, who has served as Taylor's main teacher over the years, to his latest study with traditional Indian master Srivatsa Ramaswami, a 30+ year student of Krishnamacharya.",
    featured: true
  },
  {
    name: "Stephanie Morton",
    title: "Manager",
    image: "/images-in-use/teachers-used/stephanie-morton-bio-2026.jpg",
    bio: "Stephanie Morton has been teaching yoga since 2011. A long-distance runner and running coach, she has worked with many endurance athletes and has a particular interest in healthy aging, functional movement, and sustainable practice.\nStephanie’s approach is pragmatic and accessible while remaining grounded in traditional yoga teachings and philosophy. Her classes thoughtfully combine asana and functional movement with pranayama and meditation to support students both on and off the mat. She also specializes in prenatal and postnatal yoga.\nAs one of a handful of actively teaching Yoga Medicine® Therapeutic Specialists in Canada, Stephanie has completed advanced training in anatomy, physiology, therapeutic applications of yoga, and evidence-informed movement practices. At Shanti, she is actively involved in the 200-hour teacher training program and leads courses in the 500-hour program, including Pranayama and Myofascial Release. She also leads Shanti’s teaching mentorship program, supporting teachers as they develop their confidence, knowledge, and authentic teaching voice.",
    featured: true
  },
  {
    name: "Blaine Carter",
    title: "Teacher",
    image: "/images-in-use/teachers-used/blaine-carter.jpeg",
    bio: "Blaine's doorway into yoga was through lunchtime yoga classes in the workplace in 2010. Then, before he could use his sweet deal groupon at Moksha Dartmouth, he was working out of country and practicing Bikram regularly.\nUpon returning home, he has been practicing at Shanti ever since. He completed his 200hr YTT in 2014, followed up with 50hr Yin TT through Shanti. He also gained certifications with the level 1 Great Yoga Wall, SUP Yoga Instructor, Love Your Brain YTT and Yoga Nidra."
  },
  {
    name: "Renee Babin",
    title: "Teacher",
    image: "/images-in-use/teachers-used/renee.jpg",
    bio: "Renée is a 200RYT who centres her practice in the transformative nature of yoga. Her class offers spaciousness as well as challenge in an opportunity to self-discover, self-express and grow. Expect a soothing voice to ground you in a practice created with intent of self awareness.\nRenée is passionate about bringing human centred practice to all areas of society. With this in mind, she brings an informed view to her teaching and realizes the power of yoga on the mental and physical aspects of the body."
  },
  {
    name: "Andrea Gracia",
    title: "Teacher",
    image: "/images-in-use/teachers-used/andrea-gracia.jpg",
    bio: "My name is Andrea Gracia and I have been practicing Yoga for a little bit more than 10 years. I started this journey when I was living in México, my home land.\nThroughout the years I have witnessed how yoga has transformed my life in many different ways.\nI had the fortune to travel to the Motherland of Yoga a couple of years ago and train with my teacher in the banks of the Himalayas and later on I was lucky to travel again to South India to study with Saraswati Jois the traditional Ashtanga Vinyasa style in Mysore. My experience in India and what I have learned from my teachers in México and Canada and my personal practice throughout these years is something I wish to share with more people.",
    objectPosition: "object-bottom"
  },
  {
    name: "Kristie Willems",
    title: "Teacher",
    image: "/images-in-use/teachers-used/kristie-willems.jpg",
    bio: "Kristie remembers thinking, 'Wow, I'm twenty-three - if my back feels this bad now, what is it going to be like in ten years?' Kristie started yoga in hopes that it would heal her chronic back pain. When it did, she knew that she wanted to offer yoga to others. Kristie has been certified in Hatha Yoga for a decade and has done intensive trainings close to her home in Ontario, and around the world. She is passionate about connecting the body and breath while helping students find ways to align and lengthen their bodies in a way that releases pain and discomfort. Her classes are full of insightful, intelligent, alignment-oriented cues, and a balanced sequence of poses. Her goal is to leave you feeling centred, present, and better than when you arrived."
  },
  {
    name: "Emilie Fabre",
    title: "Teacher",
    image: "/images-in-use/teachers-used/emilie-fabre.jpg",
    bio: "In Fall of 2009 Emilie completed a 200 hour, Yoga Alliance certified teacher training in Edmonton. She believes the person she was then was broken down into many pieces and re-sculpted. The new insight, and perspective gained, also brought acceptance of who she is and the desire to guide others on this path of self-awareness, acceptance and compassion."
  },
  {
    name: "Paighton Arseneault",
    title: "Social Media Coordinator",
    image: "/images-in-use/teachers-used/paighton-arseneault-bio-2026.png",
    bio: "Paighton's yoga journey started several years ago at Shanti Halifax. Arriving with few expectations, and leaving fulfilled with a newfound sense of peace, she knew she had found a home in this community. After several years of dreaming to do so, Paighton completed her 200HR Yoga Teacher Training with Shanti in the Fall of 2021, and shortly after her 75HR Yin Teacher Training with Shanti in the Winter of 2022. She is beyond thrilled to share her passion further among the Shanti community."
  },
  {
    name: "Amanda Greenwood",
    title: "Teacher",
    image: "/images-in-use/teachers-used/amanda-greenwood-2.jpeg",
    bio: "Amanda Greenwood (she/her) is a Recreation & Leisure graduate, R-YT 200 with continued training in Myofascial, Yin, Vinyasa Krama and Kundalini. Amanda began her teacher training in January 2019 and has been teaching since September 2019 in various formats with studios and gyms in HRM."
  },
  {
    name: "Trever McWilson",
    title: "Teacher",
    image: "/images-in-use/teachers-used/trever-mcwilson.jpeg",
    bio: "Trever found the Shanti team back in 2018 when he planted roots in Halifax and became a regular in attendance of our classes. Trever quickly forged bonds with fellow yogis, teachers, and enthusiasts, immersing himself in the warmth of a truly remarkable community."
  },
  {
    name: "Kevin Dougall",
    title: "Teacher",
    image: "/images-in-use/teachers-used/kevin-dougall.jpg",
    bio: "A yoga nerd at heart, Kevin brings his genuine passion for yoga to every class. He started his yoga journey at Shanti in 2011, and has since had the pleasure of training with Ryan Leier, Srivatsa Ramaswami (vinyasa krama), and Manju Jois (ashtanga), and holds a RYT 200, and RCYT (registered children's yoga teacher) certification with Yoga Alliance. He shares his dynamic style of practice which is fun, inspirational, and focused on the core traditions of yoga."
  },
  {
    name: "Diane Bellefontaine",
    title: "Teacher",
    image: "/images-in-use/teachers-used/diane-edited.png",
    bio: "I found yoga in the year 2000 and I fell in love with it- the practice, the way it made by body feel, and how calm and at ease I felt during and after the classes. I believe that Yoga has helped me to slow down, to be more present and to get more grounded. I have completed both the 200 hr and 500 hr yoga teacher training programs with TAYS (Therapeutic Approach Yoga Studio) and continue to take as much training as I can. There is so much to discover."
  },
  {
    name: "Jacqueline Adams",
    title: "Teacher",
    image: "/images-in-use/teachers-used/jacqueline-adams.jpg",
    bio: "It was the first day on a new job and my coworkers led me to an in-house yoga class. Within five breaths I realized this is what has been missing from my life. This connection with my body, breath, and movement. I felt at home, grounded, challenged and inspired. That inspiration took root and yoga has become my passion. As a dedicated yoga student since 2008, the pull to teach and share what I learned on and off my yoga mat, would not leave. So in 2017 I started the journey to teach."
  },
  {
    name: "Shanon Phelan",
    title: "Teacher",
    image: "/images-in-use/teachers-used/shanon-phelan.jpg",
    bio: "Shanon attended her first Yoga (Ashtanga) class with her Mom 25 years ago. She quickly fell in love with it, more so for the physical aspects at that time. However, it didn't take long for her to realize that Yoga was a way of living. Yoga has taught her how to love herself and others, to be gracious, to forgive, to accept, to be kind, to observe, to be present, to listen, to hold space, and to honour the beauty in the human experience. This is the heart of Shanon's practice."
  },

  {
    name: "Kyla MacKinnon",
    title: "Teacher",
    image: "/images-in-use/teachers-used/kyla-mackinnon copy.jpg",
    bio: "Kyla Mackinnon resides on the east coast of Canada in Halifax but fulfills her sense of wanderlust by traveling regularly. Most of her travels involve leading yoga retreats and yoga teacher trainings as she loves to combine her passions of connecting with people and creating memorable experiences. Kyla teaches yoga as a way to inspire others to live a happy, healthy and authentic life. She enjoys coaching people and creating a space where they feel comfortable and confident in order to reach their full potential. Thanks to her many great teachers, Kyla vows to keep the tradition of Krishnamacharya's yoga lineage alive while weaving in a mix of her own movements which she explores through continuous study. When not getting her yoga on, Kyla can be found tasting new vegan health foods, enjoying time in nature, working out with the lululemon crew, connecting with loved ones, and exploring the world."
  },
  {
    name: "Pytrik Oosterhof",
    title: "Teacher",
    image: "/images-in-use/teachers-used/pytrik.jpg",
    bio: "Pytrik completed the 200hr Yoga Teacher Training (YTT) at Shanti in 2024 and aims to share with students what she loves about yoga and life; freedom, detachment and consciousness."
  },
  {
    name: "Erika Hale",
    title: "Teacher",
    image: "/images-in-use/teachers-used/erika-hale.jpeg",
    bio: "Erika started her daily yoga practice in 2021 at Shanti Bedford as a form of exercise, but it quickly and unexpectedly transformed into a spiritual journey and lifestyle. In spring of 2024 she completed her 200 hour yoga teacher training through Shanti. In her classes you can expect a balance of strength and flexibility, with an emphasis on finding effort and ease as you move through each posture. Erika truly believes that yoga is for every body: 'if you can breathe, you can do yoga!'"
  },
  {
    name: "Nikki Martin",
    title: "Teacher",
    image: "/images-in-use/teachers-used/nikki-martin.jpg",
    bio: "Nikki came to yoga in 2012, craving an activity to get her out of the house and drawn by both the strength, grace and challenge of arm balances and inversions, and a desire to finally forge a path to peace and happiness in her life. She quickly fell in love with the practice of yoga as a whole and how it enriched all facets of her life, and though she still loves the physical challenges, it presents she has come to appreciate the mental, spiritual and philosophical aspects of the practice as well."
  },
  {
    name: "Niki Smith",
    title: "Teacher",
    bio: "Niki has been part of this beautiful community since the beginning, and is forever grateful for the lessons she has learned from her teachers, mentors, students, and friends.\n\nWhen she began her journey of teaching, she wanted to empower everyone with the gift of yoga. Over the years she has had the honour of teaching many different styles, including Hatha, Vinyasa, Yin, Restorative, Meditation, Prenatal, and Children's yoga, to name a few.\n\nTo Niki, yoga means healing and growth. She is grateful for every class she teaches, feeling lucky to hold space for others so they have this opportunity.\n\nShe believes you have to show up exactly as you are—and that is more than enough. She believes you have to make all the mistakes: smile, laugh, cry, or take deep breaths, but feel your way through it. This is how we grow. She believes that having compassion for yourself is key to self-love, and that self-love is the start of healing.\n\nHer hope is that students find this in her classes."
  },
  {
    name: "Courtney Parsons",
    title: "Teacher",
    image: "/images-in-use/teachers-used/courtney-parsons.jpg",
    bio: "Courtney was introduced to yoga at a young age in the midst of her dancing career. She found yoga at a time where flexibility and strength were an asset to being a competitive dancer. While her practice grew, she noticed the benefits that yoga had on her mental clarity and well being.\nFeeling inspired and continuously challenged by her yoga teachers and mentors, Courtney decided to take the next step of completing a 200hr teacher training with Shanti Yoga.",
    objectPosition: "object-top"
  },
  {
    name: "Andrea Robinson",
    title: "Teacher",
    image: "/images-in-use/teachers-used/Andrea Robinson.jpg",
    bio: "Andrea discovered yoga at a local community center in 2010 and was immediately drawn to the transformational nature of the practice. The Shanti Community has played a large role in her life since then. She completed Shanti's 200hr Yoga Teacher Training program in 2021 as a way to deepen her own personal practice and has completed further training in Kundalini, Yin, Vinyasa Krama and Pranayama. Andrea now enjoys creating and holding space for others to experience the connection to the self that yoga provides.",
    objectPosition: "object-top"
  },
  {
    name: "Louise Angel",
    title: "Teacher",
    image: "/images-in-use/teachers-used/Louise Angel.jpeg",
    bio: "Fifteen years ago, I discovered yoga as an alternative to high school gym class and was instantly drawn to its unique style of movement. What began as a purely physical practice soon evolved into something much deeper. As I continued my journey through life's challenges, yoga became a grounding force that sparked a deeper curiosity about its ancient roots and transformative potential.\nIn 2025, I completed my 200-hour Yoga Teacher Training (YTT) and I continue to explore and reconnect with my mind, body, and soul through yoga. I hope to inspire the same sense of curiosity and self-discovery in those who practice with me!"
  },
  {
    name: "Leanna Letterio",
    title: "Teacher",
    image: "/images-in-use/teachers-used/Leanna Letterio.jpg",
    bio: "Leanna's yoga journey began over a decade ago and has been a steady thread through seasons of challenge, growth, and self-discovery. Through movement, breath, and meditation, she's learned to cultivate peace, build strength, and find moments of joy—no matter what life holds.\nHer teaching is rooted in mindfulness and inspired by movement, offering thoughtful, accessible practices that ground you in the foundations of yoga while exploring creative ways to flow through the familiar. Guided by her personal health journey and background in architecture, Leanna approaches each class with care and curiosity, weaving sequences that invite you to slow down, build strength, and reconnect.\nShe completed her 200-hr Hatha and Vinyasa training in Bali and began teaching community classes on the beaches of Australia. Whether you come seeking clarity, balance, or a deeper connection to yourself, Leanna holds space for you to meet yourself exactly where you are."
  },
  {
    name: "Katherine King",
    title: "Teacher",
    image: "/images-in-use/teachers-used/Katherine King.jpg",
    bio: "Katherine King is a dedicated yoga teacher who brings passion and expertise to every class."
  },
  {
    name: "Jasmine Chauhan",
    title: "Teacher",
    image: "/images-in-use/teachers-used/Jasmine Chauhan.jpeg",
    bio: "Jasmine completed her 200-hour YTT with Shanti in June 2024 with continued training in hands-on assists and yoga as social justice work, both on and off the mat. What drives Jasmine to teach yoga is to contribute to community spaces where yoga is more accessible and inclusive for all. Her classes promote self-awareness and curiosity while offering both personal and collective experiences for movement. Students can expect a warm voice to guide them through a practice with elements of challenge, sweat, pause, and reflection."
  },
  {
    name: "Natasha Pollock",
    title: "Teacher",
    image: "/images-in-use/teachers-used/Natasha Polluck.jpg",
    bio: "Natasha Pollock brings her love of yoga and dedication to her students to every class she teaches.",
    objectPosition: "object-top"
  },
  {
    name: "Hayley Westerman",
    title: "Teacher",
    image: "/images-in-use/teachers-used/Hayley Westerman.jpeg",
    bio: "Hayley is a Vinyasa and Yin Yoga teacher and Registered Massage Therapist whose practice is rooted in nature, mindfulness, and intentional movement.\nShe began her yoga journey 15 years ago while living in the mountains, where the landscape sparked a deep appreciation for stillness, breath, and embodied presence.\nIn the fall of 2016, Hayley completed her 200-hour Yoga Teacher Training in California, immersing herself in philosophy, anatomy, and the art of sequencing.\nHer classes blend fluid Vinyasa flow with the grounding, introspective qualities of Yin, inviting students to cultivate strength, ease, and awareness from the inside out.\nAs a Registered Massage Therapist at East Coast Wellness, she draws on her therapeutic background to create practices that support mobility, release tension, and nourish the nervous system.\nHayley's teaching style is warm, intuitive, and welcoming—offering a space where every student feels supported in their own unique journey."
  },
  {
    name: "Janiessa Jarvis",
    title: "Teacher",
    image: "/images-in-use/janessa.jpg",
    objectPosition: "object-[50%_20%]",
    bio: "Hi my name is Janiessa,\nI found Pilates and yoga during a season of recovery after severe injuries and multiple surgeries. I was looking for a way to move my body again, rebuild trust in what it could do, and regain confidence in myself through movement. As a mom of three, I was also searching for something that allowed for personal time, community and a way to fill my cup.\nThat journey eventually led me to teaching. I am a classically and comprehensively trained Pilates and Reformer instructor. I love helping others discover just how strong and capable their bodies are. In every class, I focus on the three C's of Pilates: centering, concentration, and control, while creating a supportive and welcoming space for all levels.\nI also hold my 200-hour Yoga Teacher certification and come from a diverse sports background. Over the years, I've trained and competed in martial arts, bikini bodybuilding, boxing, rugby, baseball, and more. These experiences taught me the value of discipline, resilience, and moving with purpose—lessons I bring into every class I teach.\nMy classes are set to music and designed to help you move safely, build strength, improve stability, and feel good in your body. Whether you're brand new to Pilates or have been practicing for years, my goal is to help you leave class feeling stronger, more confident, and empowered in your movement.\nI can't wait to move with you!"
  },
  {
    name: "Shannon Farrell",
    title: "Teacher",
    image: "/images-in-use/shannon-farrell.jpeg",
    objectPosition: "object-top",
    bio: "Shannon discovered Pilates after a lifetime in sports and movement. Growing up as a competitive athlete and later playing NCAA Division III ice hockey at Trinity College, she developed a deep appreciation for strength, mobility, and the connection between movement and performance.\nAfter years of training and coaching, Shannon turned to Pilates as a way to prevent injuries and move more intentionally. She has participated in both classical and contemporary Pilates training and is certified in Contemporary Pilates.\nHer classes blend athletic strength with mindful movement, designed to leave you feeling stronger, more balanced, and energized. Expect a mix of core-focused challenges, and plenty of millennial-era music to keep things fun. Shannon is passionate about creating a welcoming environment where everyone feels supported, whether you're new to movement or a seasoned practitioner."
  },
  {
    name: "Coeli Marsh",
    title: "Teacher",
    certifications: "MEd, E-RYT 500",
    image: "/images-in-use/coeli-marsh.jpg",
    bio: "Coeli Marsh, MEd, E-RYT 500, has been a yoga teacher and trusted mentor for over two decades. She has taught in studios, K-12 schools, hospitals, and retreat centers, facilitating adaptive and inclusive group experiences. In 2001, Coeli founded the Teachers Study Project, a professional training resource for yoga teachers. Coeli is adept at integrating her background in psychology and education into yoga as a healing art, making the classroom a safe container where all bodies and abilities are welcome. In her teaching, she emphasizes a joyful approach, utilizing the therapeutic power of playfulness in navigating challenges and learning the application of mindfulness into everyday life."
  },
  {
    name: "Shyla Hacala",
    title: "Teacher",
    image: "/images-in-use/shyla-hacala.jpeg",
    objectPosition: "object-[63%_0%]",
    bio: "Shyla is a Certified Yoga Therapist and Pilates teacher with 1,000 hours of therapeutic yoga training and certification in the Barre Pilates Method. Specializing in therapeutic alignment, nervous system regulation, and somatics, Shyla is passionate about creating sustainable movement patterns that prioritize joint health. Her classes offer a supportive, fun, and challenging practice that builds physical resilience and nervous system ease."
  },
  {
    name: "Taq Kaur Bhandal",
    title: "Teacher",
    image: "/images-in-use/taq-kaur-bhandal.jpg",
    objectPosition: "object-[50%_28%]",
    bio: "Taq Kaur Bhandal is a certified Pilates instructor who believes movement should help people feel stronger, more connected, and more at home in their bodies. Her classes focus on mindful movement, functional strength, and building confidence and self-love through thoughtful, accessible programming that welcomes participants of all experience levels.\nOutside the studio, Taq is the Director of Equity and Community Supports at NSCAD University and the Founder of I'm With Periods. She brings the same compassionate, evidence-informed approach to her teaching, creating a supportive space where clients can challenge themselves, move with intention, and leave feeling energized."
  },
  {
    name: "Gabrielle Kelly",
    title: "Teacher",
    image: "/images-in-use/teachers-used/gabrielle-kelly.jpg",
    objectPosition: "object-[50%_35%]",
    bio: "I started practising yoga in 2009 as part of my recovery from a life-changing injury. Yoga became a way for me to reconnect with a body that felt unfamiliar and find joy in new ways of movement.\nAs a new teacher, I'm looking forward to sharing that feeling of joy through movement with others. I like to create classes that are engaging, challenging, and fun. You'll enjoy moving with breath and finding a sense of calm during a dynamic class that doesn't take itself too seriously. Yoga is for everyone, my goal is to create a comfortable space where we can practice together at any stage of your yoga journey."
  },
  {
    name: "Mary-Jane Scott",
    title: "Teacher",
    image: "/images-in-use/teachers-used/mary-jane-scott.jpg",
    objectPosition: "object-top",
    bio: "Initially drawn to flowing with grace, breath and strength in power vinyasa, Mary-Jane (MJ/she/her) quickly began to crave the sense of grounding found on her yoga mat. Regular practice built strength, offered support with recurring back issues, and sparked an interest in the benefits beyond asana. Her exploration of yoga expanded outside the Shanti studios through travel to festivals and retreats. To enrich her personal practice, MJ completed yoga teacher training in 2022. This ignited a curiosity in the diversity of yoga that led her to pursue a range of additional certifications. MJ enjoys holding space for others and bringing a sense of creativity to her classes."
  },
  {
    name: "Grace Young",
    title: "Teacher",
    image: "/images-in-use/teachers-used/grace-young.jpg",
    objectPosition: "object-[50%_35%]",
    bio: "Grace Young completed her 200-hour yoga teacher training with Shanti this spring, after practicing with the studio for the past few years. She started practicing yoga at 16 and has loved being part of the Shanti community, including through the Energy Exchange program.\nAfter several years of travelling and working remotely, Grace is happy to be back in her hometown of Halifax. She works in the climate space, having previously worked in policy and advocacy for the clean energy transition and now as a communications strategist and consultant, focusing on equitable climate and energy program design and community engagement. She has a Master’s in Gender and Equity Studies, with a focus on climate justice.\nGrace is an avid scuba diver, and spends as much time in the oceans as she can. She is excited to begin her teaching journey and be part of the mentorship program!"
  },
  {
    name: "Sarah Mason",
    title: "Teacher",
    image: "/images-in-use/teachers-used/sarah-mason.jpeg",
    objectPosition: "object-[50%_60%]",
    bio: "Sarah is a comprehensively trained STOTT Pilates instructor, certified yoga instructor, Pre- and Postnatal Corrective Exercise Specialist (PCES), and Functional Range Conditioning (FRC) mobility specialist. She believes movement should help us feel more capable, connected, and at home in our bodies throughout every stage of life.\nHer breath-led classes blend strength, mobility, and stability with thoughtful cueing and a sense of curiosity. Her background in both Pilates and yoga influences the way she teaches, bringing together precise, intentional movement with breath, body awareness, and space to explore."
  },
  {
    name: "Abra Morrison",
    title: "Teacher",
    image: "/images-in-use/teachers-used/abra-morrison.jpg",
    objectPosition: "object-[50%_35%]",
    bio: "Abra’s passion for movement began at the age of three when she first discovered dance. By twelve, she had incorporated yoga into her training, beginning a lifelong journey of exploring the connection between movement, breath, and well-being.\n\nIn 2014, Abra completed both her 200-hour and 500-hour Hatha Vinyasa Yoga Teacher Training at T.A.Y.S. (Therapeutic Approach Yoga Studio) in Halifax, Nova Scotia. She later became an integral part of the T.A.Y.S. teacher training team, serving as a faculty member for both the 200-hour and 500-hour programs, as well as a program coordinator.\n\nHer dedication to learning extends beyond the yoga studio. Abra holds a Bachelor of Fine Arts in Contemporary Dance, a degree in Child and Youth Care, and a Business degree specializing in Accounting and Human Resources. Her diverse educational background brings a unique blend of creativity, knowledge, and understanding to her teaching.\n\nWith a strong foundation in anatomy, alignment, and mindful movement, Abra creates classes that are both engaging and accessible. Her teaching emphasizes the connection between breath and movement, encouraging students to explore their abilities, build confidence, and discover their own potential.\n\nFrom gentle Chair Yoga and restorative Yin to dynamic Power Yoga and advanced practices, Abra enjoys teaching a wide range of styles. Above all, she strives to create a welcoming, supportive, and inclusive environment where students of all levels feel comfortable, challenged, and empowered in their practice."
  },
  {
    name: "Lindsey Morgan",
    title: "Teacher",
    image: "/images-in-use/teachers-used/lindsey-morgan.jpg",
    objectPosition: "object-[50%_40%]",
    bio: "Lindsey is a Certified Personal Trainer, Reformer and Mat Pilates Instructor with a lifelong passion for movement, sport, and wellness.\n\nExpect a slow but spicy burn, with a focus on mindful movement, proper alignment, breathwork, and controlled strength.\n\nHer goal is to make movement something you look forward to, creating an empowering environment where you can honour your body, challenge yourself beyond your comfort zone, and leave every class feeling stronger, both mentally and physically."
  },
  {
    name: "Christine Guzzwell",
    title: "Teacher",
    image: "/images-in-use/teachers-used/christine-guzzwell.jpg",
    objectPosition: "object-bottom",
    bio: "I am a passionate yoga student and instructor with 6 years of teaching experience. I love teaching dynamic flows, grounding hatha practices and calming yin yoga sequences. Alongside my yoga teacher training I also enjoy teaching yoga fusion and fitness classes! In my classes you can always expect to feel safe, calm, strong and encouraged. We are all here to move and breathe together. I can't wait to practice alongside you 🙏🏻"
  }
];

export default function TeachersPage() {
  const teacherRefs = useRef<{[key: string]: HTMLDivElement | null}>({});
  const [targetTeacherSlug, setTargetTeacherSlug] = useState("");

  useEffect(() => {
    // Check if there's a hash in the URL and scroll to/expand that teacher
    if (typeof window !== 'undefined' && window.location.hash) {
      const hash = window.location.hash.substring(1); // Remove the #
      const slug = hash === "paighton-arsenault" ? "paighton-arseneault" : hash;
      setTargetTeacherSlug(slug);
      const targetElement = teacherRefs.current[slug];
      if (targetElement) {
        // Small delay to ensure page is fully loaded
        setTimeout(() => {
          targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          // Trigger a visual highlight effect
          targetElement.style.transition = 'box-shadow 0.3s ease';
          targetElement.style.boxShadow = '0 0 20px rgba(150, 191, 80, 0.5)';
          setTimeout(() => {
            targetElement.style.boxShadow = '';
          }, 2000);
        }, 500);
      }
    }
  }, []);

  const createTeacherSlug = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  };

  const isTargetTeacher = (teacherSlug: string) => {
    return targetTeacherSlug === teacherSlug;
  };

  return (
    <>
      <PageHero
        badge="Meet Our Community"
        title={<>Learn from <span className="gradient-sage-text">Experienced Teachers</span></>}
        subtitle="Our teachers are the backbone of Shanti. They are what make our studio unique and what brings our community together. Each one of our teachers brings their own approach to Yoga, coming from different training backgrounds and methodologies."
      />

      {/* Featured Teachers */}
      <section className="py-24 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {teachers.filter(t => t.featured).map((teacher, index) => {
              const teacherSlug = createTeacherSlug(teacher.name);
              return (
                <div 
                  key={index} 
                  id={teacherSlug}
                  ref={(el) => { teacherRefs.current[teacherSlug] = el; }}
                  className="relative bg-white rounded-2xl overflow-hidden shadow-xl"
                >
                  <div className="aspect-[3/4] relative">
                    {teacher.image ? (
                      <Image
                        src={teacher.image}
                        alt={teacher.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className={`object-cover ${teacher.objectPosition || ''}`}
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-sage-green/20 to-sage-green/5" />
                    )}
                  </div>
                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-2xl font-bold">{teacher.name}</h3>
                      <p className="text-sage-green font-medium">{teacher.title}</p>
                      {teacher.certifications && (
                        <p className="text-sm text-muted-foreground">{teacher.certifications}</p>
                      )}
                    </div>
                    <Bio text={teacher.bio} autoExpand={isTargetTeacher(teacherSlug)} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Other Teachers Grid */}
      <section className="py-24 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {teachers.filter(t => !t.featured).map((teacher, index) => {
              const teacherSlug = createTeacherSlug(teacher.name);
              return (
                <div 
                  key={index} 
                  id={teacherSlug}
                  ref={(el) => { teacherRefs.current[teacherSlug] = el; }}
                  className="bg-white rounded-xl overflow-hidden shadow-lg"
                >
                  {teacher.image ? (
                    <div className="aspect-[3/2] relative">
                      <Image
                        src={teacher.image}
                        alt={teacher.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className={`object-cover ${teacher.objectPosition || ''}`}
                      />
                    </div>
                  ) : null}
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2">{teacher.name}</h3>
                    <Bio text={teacher.bio} autoExpand={isTargetTeacher(teacherSlug)} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

    </>
  );
} 