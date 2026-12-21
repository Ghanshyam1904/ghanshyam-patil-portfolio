# Ghanshyam Patil | AI & ML Engineer

A static portfolio with three project case studies, experience, technical skills, a publication, and a downloadable résumé.

## Publish on Render

1. [Create a private GitHub repository](https://github.com/new) for this site. A suggested name is `ghanshyam-patil-portfolio`. Leave the repository empty.
2. Extract the ZIP. Upload the `public` folder, `render.yaml`, and this README together into the repository root and commit. Keep the whole public folder, including its font and image subfolders. The GitHub home page for the repository should show `render.yaml` alongside `public`.
3. In the [Render dashboard](https://dashboard.render.com/), choose **New** and then **Blueprint**. Connect the GitHub repository. If prompted, grant Render access to this repository.
4. Review the single static site in the preview. If another service in your workspace already uses this name, change the name in `render.yaml` and commit first. Deploy the Blueprint and open the URL Render assigns.
5. Check the project details, résumé download, and contact links. The website and résumé will be public even if the repository is private.

## Manual static site settings

If you choose **New** and then **Static Site** instead of a Blueprint, connect the same repository. Leave Root Directory empty, set Build Command to `test -s public/index.html`, and set Publish Directory to `public`. Use only one of these deployment methods.

## Local preview and updates

Open `public/index.html` in a browser. No packages or API keys are required. Edit the site in `public/`. To update the résumé, replace `public/Ghanshyam-Patil-Resume.pdf` with a PDF using the same filename. Review the contact details before publishing.

Commit and push changes to the branch connected to Render. The original ChatGPT portfolio is separate and future edits there do not sync to this repository.
