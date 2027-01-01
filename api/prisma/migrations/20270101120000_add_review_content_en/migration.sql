-- AlterTable
ALTER TABLE "Review" ADD COLUMN "contentEn" TEXT;

-- Translate the reviews already published
UPDATE "Review" SET "contentEn" = translation."contentEn"
FROM (VALUES
    ('3627453e-61a5-433a-af7b-af5ee76431d2', 'Best upload service in Brazil. I''ve been using it for years and never had a single problem or data leak :D'),
    ('0158caf3-73dc-4591-9e14-f7e248202e13', 'The site has helped me a lot whenever I needed to upload a file. Huge thanks and congrats to Feridinha for the site, and here''s to more amazing projects like this one and Sync! <3'),
    ('88edf65c-64cd-43db-86aa-08a151885f77', 'Complete site, super useful, full of tools and free on top of that, so damn good!! Thank you Feridinha <3'),
    ('b38101e2-37d5-4b84-99ac-c5216a75c03d', 'Really good site, fast, practical, and I''ve never had problems uploading my files. Now the gallery makes it much easier to find media I''d lost. 10/10.'),
    ('54ad26d9-5ff7-4702-a258-f15555d2d663', 'Very complete and very well-structured site. Easy to use for uploads, and free on top of that.'),
    ('0d3edbe4-edfa-4e32-88fc-402c8ba34e4b', 'Complete, fast and very useful in my day-to-day. And it''s totally free. 10/10 project.'),
    ('39a61238-cd63-466d-8dda-01f33f784db3', 'I''ve been using this service for years and it has always been very functional and efficient, and totally free on top of that! 10/10'),
    ('10e6f68e-2842-4e91-bf98-27ffebd77e7c', 'It helped me a lot! I had no problems with the site. You can trust it, nobody is going to steal your data or anything like that, it''s really safe!'),
    ('e85bd691-ab78-4001-b2f8-b9469099e985', 'Definitely the best file upload site I''ve ever used. Years of using it without a single problem. Simply perfect.'),
    ('38756590-e04d-477c-8c97-00f65ce7ab29', 'Really cool, approved 👍'),
    ('ad4b3e15-a3b3-43c7-89f3-3dd8c33fc919', 'Feridinha is the BEST image hosting service I''ve ever had the honor of using <333'),
    ('dfc39a5e-ed95-4b8f-a145-3a7d91246b7d', 'Simply incredible.'),
    ('f71964a8-00b5-4a57-9baf-658e0845ad27', 'Practical, fast, easy and very useful. Congrats on the site. 10/10'),
    ('e285275c-bb46-45be-a836-b16a71e746cc', 'GREAT SITE, I''d even dare say perfect. It helps me with lots of things and all sorts of projects! Thanks Feridinha, my man, for creating this blessing!!!!!!!!!!!!!'),
    ('9cb792f9-d857-4d73-a6b5-95f4e2fa4c25', 'most fun upload site in brazil'),
    ('4c2ca4cf-36bd-470b-9e72-9a6667ea0524', 'A site with a wide range of features that people can use for fun on a Twitch stream (or even outside of streaming), with a unique layout that makes Feridinha easy to use. And best of all, it''s fast and practical. 10/10'),
    ('3b36a5da-d977-4784-a2db-e7fff3e4b649', 'really cool, I recommend it'),
    ('b2f2130b-626a-407b-93b4-fd1869fdcec3', 'I love feridinha <3'),
    ('11865f25-6699-4d95-be95-0d94424d087b', 'Good'),
    ('28c928bf-feee-4f0a-9e2b-bb8bf31377c7', 'i found out about feridinha through felps and ever since then i''ve loved using it for uploads! :D it''s even better in places with a small upload limit where the file won''t fit, JUST paste the link and send it, no problem at all <33'),
    ('9f50ebc5-bda5-44ff-8563-0f2b9ab07e14', 'Out of all the image upload services available on the internet, Feridinha was the only one that really managed to help me in a practical way and without any problems. Great service! Imgur''s got nothing on it!'),
    ('be36f714-5152-4c68-bff7-23cd8e362ef4', 'I discovered feridinha through Meiaum, when he was using Sync during his subathon, and both sites are simply wonderful. Feridinha lets me send images bigger than Discord allows, which is a HUUUGE lifesaver, and the best part is that it''s free, right'),
    ('77acb910-fa77-4a8b-8802-e5abdda2ccfe', 'perfect site for sending that one meme in live streams, it helps me so much!!!!'),
    ('b9d10180-84b6-48e5-8868-aa54e5959fa2', 'literally the biggest lifesaver I''ve ever had! nowadays I use it for almost everything, from silly images to music demos. super efficient and safe. thx feridinha for your immense service to this community!'),
    ('749819d3-e463-44ba-ba3c-8b5f0d41c311', 'most goated upload site, it has saved me in so many situations when I needed it :)'),
    ('4362114b-f381-4e4a-96ef-8cd62dad8cb7', 'feridinha made the best upload site in history simply because he felt like it. thank you feridinha.'),
    ('f7162d0a-0189-4245-8005-e289ccac638b', 'simply the best place ever made for uploading screenshots'),
    ('0a51fd93-f4f0-4d42-9fd4-1006670fc978', 'Even outside Twitch, Feridinha''s site has gotten me out of plenty of tight spots, letting me upload documents, photos and videos on a fast and reliable site! Sensational!'),
    ('ba5b1fa1-2c69-4163-9a80-71e37149db6c', 'the BEST upload site I''ve ever used in my life <3'),
    ('4d2296fe-2c67-44ff-91ee-84dd5907896f', 'A site of unsurpassable quality and unshakable trustworthiness: swift, expeditious and secure. Never have I suffered any mishap in dispatching files, all proceeding with admirable constancy and rigor. I would dare assert it the finest among its peers; I deem it a true honor to make use of it.'),
    ('bb997d4f-9cfe-4e3e-ba43-932b7830e771', 'Awesome tool! I use it to upload my funny images, super useful!')
) AS translation("id", "contentEn")
WHERE "Review"."id" = translation."id";
