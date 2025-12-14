# HomeController handles the main page of the app.
# In Rails, controllers manage requests and responses.
# This controller has one action: 'index', which renders the home page view.
class HomeController < ApplicationController
  # The 'index' action is called when visiting the root URL (/).
  # It doesn't do much here—just renders the view (app/views/home/index.html.erb).
  # In a full app, you'd add logic here, like fetching data from models.
  def index
  end
end